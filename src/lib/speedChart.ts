import { rollingMeans } from './rollingMeans';
import { extent, max } from 'd3-array';
import { scaleLinear, scaleTime } from 'd3-scale';
import { line } from 'd3-shape';
import { dateTicks, margin, recentStart } from './statsChart';
import type { ChartFrameModel } from './chartShared';
import type { SpeedTest } from './speedTests';
import { parseSpeedTestDate } from './speedTests';

type DatedSpeedTest = SpeedTest & {
	date: Date;
};

type ChartPoint = {
	x: number;
	y: number;
	title: string;
};

export type SpeedChartModel = ChartFrameModel & {
	points: ChartPoint[];
	averagePath: string;
};

const height = 360;

type SpeedMetric = 'download' | 'upload';
const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
const minimumYMax = 1;

const formatTimestamp = new Intl.DateTimeFormat('en-US', {
	month: 'short',
	day: 'numeric',
	hour: 'numeric',
	minute: '2-digit'
});

const getMbps = (test: DatedSpeedTest, metric: SpeedMetric) =>
	metric === 'download' ? test.downloadMbps : test.uploadMbps;

export const prepareSpeedSeries = (tests: SpeedTest[], metric: SpeedMetric) => {
	const datedTests = tests
		.map((test) => ({ ...test, date: parseSpeedTestDate(test.timestamp) }))
		.filter((test) => Number.isFinite(+test.date))
		.sort((a, b) => +a.date - +b.date);
	const averages = rollingMeans(
		datedTests,
		(test) => test.date,
		(test) => getMbps(test, metric),
		sevenDaysMs
	);
	const averagePoints = datedTests.map(({ date }, i) => ({
		date,
		average: +date - +datedTests[0].date < sevenDaysMs ? null : averages[i]
	}));
	const start = recentStart(datedTests);
	return { datedTests: datedTests.slice(start), averagePoints: averagePoints.slice(start), metric };
};
export const buildSpeedChart = (
	{ datedTests, averagePoints, metric }: ReturnType<typeof prepareSpeedSeries>,
	width: number
): SpeedChartModel => {
	const dateExtent = extent(datedTests, (test) => test.date);
	const maxMbps = Math.max(
		max(datedTests, (test) => getMbps(test, metric)) ?? 0,
		max(averagePoints, (p) => p.average ?? 0) ?? 0
	);
	const yMax = Math.max(maxMbps, minimumYMax) * 1.25; // Add padding to the top of the chart

	const xScale = scaleTime()
		.domain([dateExtent[0] ?? new Date(), dateExtent[1] ?? new Date()])
		.range([margin.left, width - margin.right]);
	const yScale = scaleLinear()
		.domain([0, yMax])
		.nice()
		.range([height - margin.bottom, margin.top]);

	return {
		width,
		height,
		margin,
		yTicks: yScale.ticks(5).map((tick) => ({
			y: yScale(tick),
			label: tick.toLocaleString('en-US')
		})),
		xTicks: dateTicks(xScale),
		points: datedTests.map((test) => ({
			x: xScale(test.date),
			y: yScale(getMbps(test, metric)),
			title: `${formatTimestamp.format(test.date)}: ${getMbps(test, metric).toFixed(2)} Mbps`
		})),
		averagePath:
			line<(typeof averagePoints)[number]>()
				.defined((point) => point.average !== null)
				.x((point) => xScale(point.date))
				.y((point) => yScale(point.average ?? 0))(averagePoints) ?? ''
	};
};
