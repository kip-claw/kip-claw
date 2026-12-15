import { max, mean } from 'd3-array';
import { scaleLinear, scaleTime } from 'd3-scale';
import { line } from 'd3-shape';
import { timeDay, timeMonth, timeYear } from 'd3-time';
import { timeFormat } from 'd3-time-format';
import { dateTicks, margin } from './statsChart';

export type Period = { date: Date; value: number | null };
export type Frequency = 'day' | 'month';

// Use calendar slots, not elapsed milliseconds: DST and unequal months must not shift bars.
export function periods(rows: Period[], frequency: Frequency) {
	const daily = frequency === 'day';
	const interval = daily ? timeDay : timeMonth;
	const size = daily ? 7 : 12;
	const totals = new Map<number, number>();
	for (const { date, value } of rows) {
		if (!Number.isFinite(+date) || value === null || !Number.isFinite(value)) continue;
		const key = +interval.floor(date);
		totals.set(key, (totals.get(key) ?? 0) + value);
	}
	if (!totals.size) return [];
	const dates = interval.range(
		new Date(Math.min(...totals.keys())),
		interval.offset(new Date(Math.max(...totals.keys())), 1)
	);
	const values = dates.map((d) => totals.get(+d) ?? (daily ? 0 : null));
	return dates.map((date, i) => {
		const window = values.slice(Math.max(0, i - size + 1), i + 1);
		return {
			date,
			value: values[i],
			average: window.length === size && !window.includes(null) ? (mean(window) ?? null) : null
		};
	});
}

export function periodChart(
	series: ReturnType<typeof periods>,
	frequency: Frequency,
	width: number
) {
	const height = width < 500 ? 260 : 320;
	const baseline = height - margin.bottom;
	const span = Math.max(1, width - margin.left - margin.right);
	const step = span / series.length;
	const x = (i: number) => margin.left + (i + 0.5) * step;
	const y = scaleLinear()
		.domain([0, Math.max(1, max(series, (d) => d.value) ?? 0)])
		.nice(5)
		.range([baseline, margin.top]);
	const points = series.map((p, i) => ({
		...p,
		x: x(i),
		y: y(p.value ?? 0),
		lineY: p.average === null ? null : y(p.average)
	}));
	const start = points[0].date,
		end = points[points.length - 1].date;
	const time = scaleTime()
		.domain([start, end])
		.range([x(0), x(points.length - 1)]);
	const years = timeYear.range(start, new Date(+end + 1));
	const stride = Math.max(1, Math.ceil((54 * Math.max(1, years.length)) / span));
	const xTicks =
		frequency === 'month' && years.length >= 2
			? years
					.filter((_, i) => (years.length - i - 1) % stride === 0)
					.map((date) => ({ x: x(timeMonth.count(start, date)), label: timeFormat('%Y')(date) }))
			: dateTicks(time);
	return {
		width,
		height,
		margin,
		baseline,
		points,
		step,
		xTicks,
		yTicks: y
			.ticks(5)
			.filter((t) => frequency === 'day' || Number.isInteger(t))
			.map((t) => ({ y: y(t), label: t.toLocaleString('en-US') })),
		path:
			line<(typeof points)[number]>()
				.defined((p) => p.lineY !== null)
				.x((p) => p.x)
				.y((p) => p.lineY ?? 0)(points) ?? ''
	};
}
