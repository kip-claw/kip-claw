import { timeDay } from 'd3-time';
import { max } from 'd3-array';
import { scaleTime, scaleLinear } from 'd3-scale';
import { dateTicks, margin, formatDay } from './statsChart';
import type { ChartFrameModel } from './chartShared';
import type { TokenUsageDay } from './tokenUsage';

export type TokenUsageSeries = 'input' | 'output';

export type TokenUsageChartModel = ChartFrameModel & {
	bars: Array<{
		x: number;
		width: number;
		segments: Array<{ y: number; height: number; series: TokenUsageSeries }>;
		title: string;
	}>;
};

const height = 360;
const parseDay = (day: string) => new Date(`${day}T00:00:00`);
const formatInt = new Intl.NumberFormat('en-US');
const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 2 });

export const buildTokenUsageChart = (
	days: TokenUsageDay[],
	width: number
): TokenUsageChartModel => {
	const sorted = [...days].sort((a, b) => a.date.localeCompare(b.date));
	// Leave gaps for unreported days and center each bar on its date.
	const first = sorted.length ? parseDay(sorted[0].date) : new Date(0);
	const last = sorted.length ? parseDay(sorted[sorted.length - 1].date) : first;
	const dayWidth = (width - margin.left - margin.right) / (timeDay.count(first, last) + 1);
	const xScale = scaleTime()
		.domain([first, last])
		.range([margin.left + dayWidth / 2, width - margin.right - dayWidth / 2]);
	const maximum = max(sorted, (day) => day.inputTokens + day.outputTokens) ?? 0;
	const yScale = scaleLinear()
		.domain([0, maximum * 1.1 || 1])
		.nice()
		.range([height - margin.bottom, margin.top]);
	const baseline = height - margin.bottom;

	const bars = sorted.map((day) => {
		const x = xScale(parseDay(day.date)) - dayWidth * 0.4;
		const inputY = yScale(day.inputTokens);
		const stackedY = yScale(day.inputTokens + day.outputTokens);
		return {
			x,
			width: dayWidth * 0.8,
			segments: [
				{ series: 'input' as const, y: inputY, height: Math.max(0, baseline - inputY) },
				{ series: 'output' as const, y: stackedY, height: Math.max(0, inputY - stackedY) }
			],
			title: `${formatDay(parseDay(day.date))}: ${formatInt.format(day.inputTokens)} input + ${formatInt.format(day.outputTokens)} output tokens · ${day.calls} turn${day.calls === 1 ? '' : 's'}`
		};
	});

	const xTicks = sorted.length ? dateTicks(xScale) : [];
	return {
		width,
		height,
		margin,
		yTicks: yScale.ticks(5).map((tick) => ({ y: yScale(tick), label: compact.format(tick) })),
		xTicks,
		bars
	};
};
