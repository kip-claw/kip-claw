import { extent } from 'd3-array';
import { scaleLinear, scaleTime } from 'd3-scale';
import { line } from 'd3-shape';
import { margin, dateTicks, recentStart } from './statsChart';
import type { DomainRunSummary } from './cloudflareDomains';

export function buildCloudflareDomainChart(runs: DomainRunSummary[], width: number) {
	const all = runs.map((run) => ({ ...run, date: new Date(run.timestamp) }));
	const rows = all.slice(recentStart(all));
	const [low, peak] = extent(rows, (r) => r.medianMs ?? undefined);
	if (low === undefined || peak === undefined) return null;
	const padding = Math.max(1, peak * 0.08);
	const height = width < 520 ? 236 : 274;
	const x = scaleTime()
		.domain([rows[0].date, rows.at(-1)!.date])
		.range([margin.left, width - margin.right]);
	const y = scaleLinear()
		.domain([Math.max(0, low - padding), peak + padding])
		.nice(4)
		.range([height - margin.bottom, margin.top]);
	const points = rows.map((r) => ({
		...r,
		x: x(r.date),
		y: r.medianMs === null ? null : y(r.medianMs)
	}));
	const draw = line<(typeof points)[number]>()
		.defined((d) => d.y !== null)
		.x((d) => d.x)
		.y((d) => d.y!);
	// Split at a missed eight-hour check rather than drawing through an outage.
	const segments = points.flatMap((p, i) =>
		i && +p.date - +points[i - 1].date > 12 * 3600000 ? [{ ...p, y: null }, p] : [p]
	);
	return {
		width,
		height,
		margin,
		points,
		path: draw(segments) ?? '',
		xTicks: dateTicks(x),
		yTicks: y.ticks(4).map((v) => ({ y: y(v), label: v.toLocaleString('en-US') }))
	};
}
