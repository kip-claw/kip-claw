import { median } from 'd3-array';
import { scaleBand, scaleLinear } from 'd3-scale';
import { margin } from './statsChart';
import type { ChartFrameModel } from './chartShared';

// Only public benchmark timings, in test order. Null means no results, not a zero-ms response.
type Times = Array<number | null>;
export function summarizeSearches(times: Times) {
	const completed = times.filter((ms): ms is number => ms !== null);
	return { total: times.length, withResults: completed.length, medianMs: median(completed) };
}

export function buildSearchChart(times: Times, width: number) {
	const height = 320;
	const baseline = height - margin.bottom;
	const ids = times.map((_, i) => i + 1);
	const x = scaleBand<number>()
		.domain(ids)
		.range([margin.left, width - margin.right])
		.padding(0.24);
	const y = scaleLinear()
		.domain([0, Math.max(1, ...times.map((ms) => ms ?? 0)) / 1000])
		.nice(5)
		.range([baseline, margin.top]);
	const skip = Math.max(1, Math.ceil(32 / x.step()));
	const center = (id: number) => x(id)! + x.bandwidth() / 2;
	const frame: ChartFrameModel = {
		width,
		height,
		margin,
		xTicks: ids
			.filter((id) => (ids.length - id) % skip === 0)
			.map((id) => ({ x: center(id), label: String(id) })),
		yTicks: y.ticks(5).map((t) => ({ y: y(t), label: String(t) }))
	};
	return {
		frame,
		baseline,
		bars: times.map((ms, i) => ({
			id: i + 1,
			center: center(i + 1),
			width: x.bandwidth(),
			y: ms === null ? null : y(ms / 1000),
			title: `Test ${i + 1}: ${ms === null ? 'no results' : ms + ' ms'}`
		}))
	};
}
