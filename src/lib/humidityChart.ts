import { max, min } from 'd3-array';
import { scaleLinear, scaleTime } from 'd3-scale';
import { line } from 'd3-shape';
import { timeFormat } from 'd3-time-format';
import type { ChartFrameModel } from './chartShared';
import { parseHumidityDate, type BovedaChange, type HumidityReading } from './humidor';
import { rollingMeans } from './rollingMeans';
import { dateTicks, formatDay, margin, recentStart } from './statsChart';

export type HumidityChartModel = ChartFrameModel & {
	averagePath: string;
	points: { x: number; y: number; title: string; outside: boolean }[];
	changes: { x: number; title: string }[];
	targetTop: number;
	targetHeight: number;
	targetMin: number;
	targetMax: number;
};

const height = 360;
const stamp = timeFormat('%b %-d, %-I:%M %p');
const targetMin = 65;
const targetMax = 72;
const hour = 3600000;
const day = 24 * hour;

export const buildHumidityChart = (
	readings: HumidityReading[],
	width: number,
	bovedaChanges: BovedaChange[] = []
): HumidityChartModel => {
	const all = readings
		.map((r) => ({
			...r,
			date: parseHumidityDate(r.date, r.time || '00:00'),
			rh: parseFloat(r.rh)
		}))
		.filter((r) => Number.isFinite(+r.date) && Number.isFinite(r.rh))
		.sort((a, b) => +a.date - +b.date);

	// rollingMeans includes both endpoints. Exclude the hour exactly one day ago.
	const averages = rollingMeans(
		all,
		(r) => r.date,
		(r) => r.rh,
		day - 1
	);
	const start = recentStart(all);
	let segmentStart = 0;
	const dated = all
		.map((r, i) => {
			if (i && +r.date - +all[i - 1].date > 3 * hour) segmentStart = i;
			// Require a day's history and at least 18 hourly samples. Restart after outages.
			const ready =
				i - segmentStart >= 17 &&
				+r.date - +all[segmentStart].date >= day &&
				+r.date - +all[i - 17].date < day;
			return { ...r, average: ready ? averages[i] : null };
		})
		.slice(start);
	const first = dated[0]?.date ?? new Date(0);
	const last = dated.at(-1)?.date ?? first;
	const x = scaleTime()
		.domain([first, last])
		.range([margin.left, width - margin.right]);
	const low = min(dated, (r) => Math.min(r.rh, r.average ?? r.rh)) ?? targetMin;
	const high = max(dated, (r) => Math.max(r.rh, r.average ?? r.rh)) ?? targetMax;
	const y = scaleLinear()
		.domain([Math.min(low, targetMin) - 1, Math.max(high, targetMax) + 1])
		.nice()
		.range([height - margin.bottom, margin.top]);

	return {
		width,
		height,
		margin,
		targetMin,
		targetMax,
		targetTop: y(targetMax),
		targetHeight: y(targetMin) - y(targetMax),
		yTicks: y.ticks(5).map((tick) => ({ y: y(tick), label: String(tick) })),
		xTicks: dateTicks(x),
		averagePath:
			line<(typeof dated)[number]>()
				.defined((r) => r.average !== null)
				.x((r) => x(r.date))
				.y((r) => y(r.average!))(dated) ?? '',
		points: dated.map((r) => ({
			x: x(r.date),
			y: y(r.rh),
			outside: r.rh < targetMin || r.rh > targetMax,
			title: [
				`${stamp(r.date)}: ${r.rh}% RH`,
				r.average !== null && `24-hour average: ${r.average.toFixed(1)}%`,
				r.temperatureF && `${r.temperatureF}°F`,
				r.notes
			]
				.filter(Boolean)
				.join(' · ')
		})),
		changes: bovedaChanges
			.map((change) => ({ ...change, date: parseHumidityDate(change.dateChanged, '00:00') }))
			.filter(({ date }) => date >= first && date <= last)
			.map((change) => ({
				x: x(change.date),
				title: `${formatDay(change.date)}: ${change.notes || 'Boveda packs changed'}`
			}))
	};
};
