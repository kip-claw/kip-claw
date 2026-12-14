import { max, min } from 'd3-array';
import { scaleLinear, scaleTime } from 'd3-scale';
import { line } from 'd3-shape';
import { timeFormat } from 'd3-time-format';
import type { ChartFrameModel } from './chartShared';
import { parseHumidityDate, type BovedaChange, type HumidityReading } from './humidor';
import { rollingMeans } from './rollingMeans';
import { dateTicks, formatDay, margin as baseMargin, recentStart } from './statsChart';

export type HumidityChartModel = ChartFrameModel & {
	averagePath: string;
	bridgePath: string;
	points: { x: number; y: number; title: string; label: string }[];
	changes: { x: number; title: string; label: string }[];
	targetTop: number;
	targetHeight: number;
	targetMin: number;
	targetMax: number;
};

const margin = { ...baseMargin, left: 38, right: 58 };
const height = 320;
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
	// Use available readings without restarting the window after a missed hour.
	const dated = all.map((r, i) => ({ ...r, average: averages[i] })).slice(start);
	const first = dated[0]?.date ?? new Date(0);
	const last = dated.at(-1)?.date ?? first;
	const x = scaleTime()
		.domain([first, last])
		.range([margin.left, width - margin.right]);
	const low = min(dated, (r) => r.average) ?? targetMin;
	const high = max(dated, (r) => r.average) ?? targetMax;
	const y = scaleLinear()
		.domain([Math.min(low, targetMin) - 1, Math.max(high, targetMax) + 1])
		.nice()
		.range([height - margin.bottom, margin.top]);

	const trend = line<(typeof dated)[number]>()
		.x((r) => x(r.date))
		.y((r) => y(r.average));
	const segments: string[] = [];
	const bridges: string[] = [];
	let from = 0;
	for (let i = 1; i < dated.length; i++) {
		if (+dated[i].date - +dated[i - 1].date < day) continue;
		segments.push(trend(dated.slice(from, i)) ?? '');
		bridges.push(trend([dated[i - 1], dated[i]]) ?? '');
		from = i;
	}
	segments.push(trend(dated.slice(from)) ?? '');
	return {
		width,
		height,
		margin,
		targetMin,
		targetMax,
		targetTop: y(targetMax),
		targetHeight: y(targetMin) - y(targetMax),
		yTicks: y.ticks(3).map((tick) => ({ y: y(tick), label: String(tick) })),
		xTicks: dateTicks(x),
		averagePath: segments.join(''),
		bridgePath: bridges.join(''),
		points: dated.map((r) => ({
			x: x(r.date),
			y: y(r.average),
			label: `${+r.average.toFixed(1)}%`,
			title: [
				`${stamp(r.date)}: ${r.rh}% RH`,
				`24-hour average: ${r.average.toFixed(1)}%`,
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
				label: formatDay(change.date),
				title: `${formatDay(change.date)}: ${change.notes || 'Boveda packs changed'}`
			}))
	};
};
