import { timeDay } from 'd3-time';
import { extent } from 'd3-array';
import { scaleLinear, scaleTime } from 'd3-scale';
import { line } from 'd3-shape';
import { dateTicks, margin } from './statsChart';
import type { ChartFrameModel } from './chartShared';
import { parseTranscriptionDate, type TranscriptionRequest } from './transcriptionDiagnostics';

type DailyPoint = { date: Date; median: number; p95: number; count: number };

export type TranscriptionChartModel = ChartFrameModel & {
	medianPath: string;
	p95Path: string;
	points: Array<{ x: number; y: number; p95Y: number; title: string }>;
};

const height = 360;
const formatTimestamp = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });
const percentile = (values: number[], p: number) => {
	return values[Math.min(values.length - 1, Math.floor((values.length - 1) * p))] ?? 0;
};

export const groupTranscriptions = (rows: TranscriptionRequest[]): DailyPoint[] => {
	const datedRows = rows
		.filter((row) => row.outcome === 'success' && row.realTimeFactor > 0)
		.map((row) => ({ ...row, date: parseTranscriptionDate(row.timestamp) }))
		.filter((row) => Number.isFinite(+row.date));
	const groups = new Map<number, { date: Date; values: number[] }>();
	for (const row of datedRows) {
		const key = +timeDay.floor(row.date);
		const group = groups.get(key) ?? { date: new Date(key), values: [] };
		group.values.push(row.realTimeFactor);
		groups.set(key, group);
	}
	const daily: DailyPoint[] = [...groups.values()]
		.map(({ date, values }) => {
			values.sort((a, b) => a - b);
			return {
				date,
				median: percentile(values, 0.5),
				p95: percentile(values, 0.95),
				count: values.length
			};
		})
		.sort((a, b) => +a.date - +b.date);
	return daily;
};
export const buildTranscriptionChart = (
	daily: DailyPoint[],
	width: number
): TranscriptionChartModel => {
	const dates = extent(daily, (row) => row.date);
	const maximum = Math.max(...daily.flatMap((row) => [row.median, row.p95]), 0.1);
	const xScale = scaleTime()
		.domain([dates[0] ?? new Date(), dates[1] ?? new Date()])
		.range([margin.left, width - margin.right]);
	const yScale = scaleLinear()
		.domain([0, maximum * 1.15])
		.nice()
		.range([height - margin.bottom, margin.top]);
	// Only join consecutive days. Isolated measurements still get dots.
	const runs: DailyPoint[][] = [];
	for (const row of daily) {
		const run = runs.at(-1);
		if (!run || timeDay.count(run[run.length - 1].date, row.date) > 1) runs.push([row]);
		else run.push(row);
	}
	const buildPath = (accessor: (row: DailyPoint) => number) =>
		runs
			.map(
				(run) =>
					line<DailyPoint>()
						.x((row) => xScale(row.date))
						.y((row) => yScale(accessor(row)))(run) ?? ''
			)
			.join('');

	return {
		width,
		height,
		margin,
		yTicks: yScale.ticks(5).map((tick) => ({ y: yScale(tick), label: `${tick}×` })),
		xTicks: dateTicks(xScale),
		medianPath: buildPath((row) => row.median),
		p95Path: buildPath((row) => row.p95),
		points: daily.map((row) => ({
			x: xScale(row.date),
			y: yScale(row.median),
			p95Y: yScale(row.p95),
			title: `${formatTimestamp.format(row.date)}: median ${row.median.toFixed(2)}×, p95 ${row.p95.toFixed(2)}× (${row.count} request${row.count === 1 ? '' : 's'})`
		}))
	};
};
