import type { ScaleTime } from 'd3-scale';
import { timeDay, timeMonth, timeWeek } from 'd3-time';
import { timeFormat } from 'd3-time-format';

export const margin = { top: 30, right: 26, bottom: 44, left: 56 };
export const formatDay = timeFormat('%b %-d');
const month = timeFormat('%b');
const year = timeFormat('%Y');

// Use calendar boundaries, not an arbitrary sample of observations.
export function dateTicks(scale: ScaleTime<number, number>) {
	const [start, end] = scale.domain();
	const width = scale(end) - scale(start);
	const days = timeDay.count(start, end);
	if (days < 2) {
		const middle = new Date((+start + +end) / 2);
		return [{ x: scale(middle), label: formatDay(middle) }];
	}
	const monthly = days >= 60;
	const interval = monthly ? timeMonth : days >= 21 ? timeWeek : timeDay;
	const dates = interval.range(start, new Date(+end + 1));
	const space = monthly ? 42 : 58;
	const step = Math.max(1, Math.ceil((interval.count(start, end) * space) / Math.max(width, 1)));
	// Keep the latest boundary visible when narrower plots skip labels.
	const anchor = dates.length - 1;
	return dates
		.filter((_, i) => (anchor - i) % step === 0)
		.map((date) => ({
			x: scale(date),
			label: !monthly
				? formatDay(date)
				: date.getMonth() === 0 && start.getFullYear() !== end.getFullYear()
					? year(date)
					: month(date)
		}));
}

// Anchor to the latest observation, not the viewer's clock. Keep prior samples for rolling means.
export function recentStart(rows: { date: Date }[]) {
	const latest = rows.at(-1)?.date;
	if (!latest) return 0;
	const cutoff = timeDay.offset(timeDay.floor(latest), -89);
	return rows.findIndex((row) => row.date >= cutoff);
}
