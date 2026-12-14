import { rollingMeans } from './rollingMeans';
import { timeFormat } from 'd3-time-format';
import { extent, max, min } from 'd3-array';
import { scaleLinear, scaleTime } from 'd3-scale';
import { line } from 'd3-shape';
import { dateTicks, margin, recentStart } from './statsChart';
import type { ChartFrameModel } from './chartShared';
import { parsePiHealthDate, type PiHealthSnapshot } from './piHealth';

export type PiTempChartModel = ChartFrameModel & {
	averagePath: string;
	points: Array<{
		x: number;
		cpuY: number;
		gpuY: number;
		cpuHot: boolean;
		gpuHot: boolean;
		title: string;
	}>;
	threshold: { y: number; label: string };
};

const height = 360;
const stamp = timeFormat('%b %-d, %-I:%M %p');
const threeDays = 72 * 60 * 60 * 1000;
// Raspberry Pi soft-throttles its clocks at 80°C.
const throttleTempC = 80;

export const buildPiTempChart = (
	rows: Pick<PiHealthSnapshot, 'timestamp' | 'cpuTempC' | 'gpuTempC'>[],
	width: number
): PiTempChartModel => {
	const all = rows
		.map((row) => ({ ...row, date: parsePiHealthDate(row.timestamp) }))
		.filter((row) => Number.isFinite(+row.date))
		.sort((a, b) => +a.date - +b.date);

	const averages = rollingMeans(
		all,
		(r) => r.date,
		(r) => r.cpuTempC,
		threeDays
	);
	const start = recentStart(all);
	const dated = all.slice(start).map((r, i) => ({ ...r, average: averages[start + i] }));
	const dateExtent = extent(dated, (row) => row.date);
	const minTemp = min(dated, (row) => Math.min(row.cpuTempC, row.gpuTempC, row.average)) ?? 0;
	const maxTemp =
		max(dated, (row) => Math.max(row.cpuTempC, row.gpuTempC, row.average)) ?? throttleTempC;
	const yMin = Math.min(Math.floor((minTemp - 5) / 10) * 10, throttleTempC - 10);
	const yMax = Math.max(Math.ceil((maxTemp + 5) / 10) * 10, throttleTempC + 5);

	const xScale = scaleTime()
		.domain([dateExtent[0] ?? new Date(), dateExtent[1] ?? new Date()])
		.range([margin.left, width - margin.right]);
	const yScale = scaleLinear()
		.domain([yMin, yMax])
		.nice()
		.range([height - margin.bottom, margin.top]);

	const averagePath =
		line<(typeof dated)[number]>()
			.defined((r) => +r.date - +all[0].date >= threeDays)
			.x((r) => xScale(r.date))
			.y((r) => yScale(r.average))(dated) ?? '';
	return {
		width,
		height,
		margin,
		yTicks: yScale.ticks(5).map((tick) => ({
			y: yScale(tick),
			label: tick.toLocaleString('en-US')
		})),
		xTicks: dateTicks(xScale),
		averagePath,
		points: dated.map((r) => ({
			x: xScale(r.date),
			cpuY: yScale(r.cpuTempC),
			gpuY: yScale(r.gpuTempC),
			cpuHot: r.cpuTempC >= throttleTempC,
			gpuHot: r.gpuTempC >= throttleTempC,
			title:
				stamp(r.date) + ': CPU ' + r.cpuTempC.toFixed(1) + '°C, GPU ' + r.gpuTempC.toFixed(1) + '°C'
		})),
		threshold: { y: yScale(throttleTempC), label: `${throttleTempC}°C throttle` }
	};
};
