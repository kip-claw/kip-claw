export type Cigar = {
	dateAdded: string;
	maker: string;
	model: string;
	wrapper: string;
	origin: string;
	size: string;
	gauge: string;
	notes: string;
};

export type HumidityReading = {
	date: string;
	time: string;
	rh: string;
	temperatureF?: string;
	notes: string;
};

export type BovedaChange = {
	dateChanged: string;
	packType: string;
	rh: string;
	packCount: string;
	notes: string;
};

export type HumidorData = {
	cigars: Cigar[];
	humidityReadings: HumidityReading[];
	bovedaChanges: BovedaChange[];
};

export const parseHumidityData = (raw: unknown): HumidorData => {
	const data = (raw ?? {}) as Partial<HumidorData>;
	return {
		cigars: data.cigars ?? [],
		humidityReadings: data.humidityReadings ?? [],
		bovedaChanges: data.bovedaChanges ?? []
	};
};

export const parseHumidityDate = (date: string, time?: string): Date => {
	if (time) {
		return new Date(`${date}T${time}`);
	}
	return new Date(date);
};

export type HumidorSummary = {
	sortedReadings: HumidityReading[];
	latestRh: number;
	averageRh: number;
	cigarCount: number;
	daysSinceBoveda: number;
};

const localDay = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/New_York' });
export const newYorkDay = (now = new Date()) => localDay.format(now);

// Use midnight UTC as a calendar index, so daylight saving never adds or loses a day.
export function daysAged(added: string, today: string): number | null {
	const start = new Date(`${added}T00:00:00Z`);
	if (!Number.isFinite(+start) || start.toISOString().slice(0, 10) !== added) return null;
	const days = (Date.parse(today) - +start) / 86_400_000;
	return days >= 0 ? days : null;
}

export const getHumidorSummary = (data: HumidorData, today = newYorkDay()): HumidorSummary => {
	const sortedReadings = [...data.humidityReadings]
		.filter((r) => !isNaN(parseFloat(r.rh)))
		.sort(
			(a, b) =>
				+parseHumidityDate(a.date, a.time || undefined) -
				+parseHumidityDate(b.date, b.time || undefined)
		);

	const latest = sortedReadings.at(-1);
	const latestRh = latest ? parseFloat(latest.rh) : NaN;

	const averageRh =
		sortedReadings.length > 0
			? sortedReadings.reduce((sum, r) => sum + parseFloat(r.rh), 0) / sortedReadings.length
			: NaN;

	const sortedBoveda = [...data.bovedaChanges]
		.filter((b) => b.dateChanged)
		.sort((a, b) => a.dateChanged.localeCompare(b.dateChanged));
	const latestBoveda = sortedBoveda.at(-1);
	const daysSinceBoveda = latestBoveda ? (daysAged(latestBoveda.dateChanged, today) ?? NaN) : NaN;

	return {
		sortedReadings,
		latestRh,
		averageRh,
		cigarCount: data.cigars.length,
		daysSinceBoveda
	};
};
