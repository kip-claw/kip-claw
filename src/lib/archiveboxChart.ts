import { extent, max } from 'd3-array';
import { scaleLinear, scaleTime } from 'd3-scale';
import { curveStepAfter, line } from 'd3-shape';
import { dateTicks, margin } from './statsChart';
import type { ChartFrameModel } from './chartShared';
import type { ArchiveBoxDay } from './archiveboxStats';

export type ArchiveBoxChartModel = ChartFrameModel & {
	path: string;
};
const height = 360;

export const buildArchiveBoxChart = (
	rows: ArchiveBoxDay[],
	width: number
): ArchiveBoxChartModel => {
	const dated = rows
		.map((row) => ({ ...row, date: new Date(`${row.date}T00:00:00`) }))
		.sort((a, b) => +a.date - +b.date);
	const range = extent(dated, (row) => row.date);
	const yMax = Math.max(max(dated, (row) => row.items) ?? 0, 1) * 1.15;
	const x = scaleTime()
		.domain([range[0] ?? new Date(), range[1] ?? new Date()])
		.range([margin.left, width - margin.right]);
	const y = scaleLinear()
		.domain([0, yMax])
		.nice()
		.range([height - margin.bottom, margin.top]);
	return {
		width,
		height,
		margin,
		yTicks: y
			.ticks(5)
			.filter(Number.isInteger)
			.map((value) => ({ y: y(value), label: value.toLocaleString('en-US') })),
		xTicks: dateTicks(x),
		path:
			line<(typeof dated)[number]>()
				.curve(curveStepAfter)
				.x((row) => x(row.date))
				.y((row) => y(row.items))(dated) ?? ''
	};
};
