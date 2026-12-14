<script lang="ts">
	import ChartFrame from './ChartFrame.svelte';
	import { buildCloudflareDomainChart } from './cloudflareDomainChart';
	import { formatDomainDateTime, type DomainRunSummary } from './cloudflareDomains';
	import { createContainerWidth } from './useContainerWidth.svelte';
	let { runs }: { runs: DomainRunSummary[] } = $props();
	const container = createContainerWidth();
	const chart = $derived(
		container.width > 0 ? buildCloudflareDomainChart(runs, Math.round(container.width)) : null
	);
	let selected = $state<number | null>(null);
	const point = $derived(chart?.points.at(selected ?? -1));
	const value = $derived(point?.medianMs == null ? 'No data' : `${Math.round(point.medianMs)} ms`);
	function inspect(event: PointerEvent) {
		if (!chart) return;
		const left = (event.currentTarget as HTMLElement).getBoundingClientRect().left;
		const x = event.clientX - left;
		selected = chart.points.reduce(
			(best, p, i) => (Math.abs(p.x - x) < Math.abs(chart!.points[best].x - x) ? i : best),
			0
		);
	}
</script>

<div class="trend" use:container.action>
	{#if chart && point}
		<ChartFrame
			{chart}
			chartId="domain-response-chart"
			heading="Response time"
			title="Median successful HTTPS response time"
			desc="Each point shows the median time for successful responses in the preceding 24 hours. Gaps indicate missing checks or no successful responses."
			axisTitle="Milliseconds"
		>
			{#snippet legend()}<span>24-hour median <strong>{value}</strong></span>{/snippet}
			<path class="trend-line" d={chart.path} />
			{#each chart.points as p}{#if p.y !== null}<circle cx={p.x} cy={p.y} r="1.7" />{/if}{/each}
			{#if point.y !== null}<circle
					cx={point.x}
					cy={point.y}
					r="5"
					stroke="var(--color-background)"
					stroke-width="2"
				/>{/if}
		</ChartFrame>
		<input
			type="range"
			min="0"
			max={chart.points.length - 1}
			value={selected ?? chart.points.length - 1}
			aria-label="Explore response times by check"
			aria-valuetext={`${formatDomainDateTime(point.timestamp)}: ${value}`}
			oninput={(e) => (selected = e.currentTarget.valueAsNumber)}
			onpointermove={inspect}
			onpointerdown={inspect}
			onpointerleave={(e) => {
				if (e.pointerType === 'mouse' && !e.currentTarget.matches(':focus-visible'))
					selected = null;
			}}
			onblur={() => (selected = null)}
			style:height={`${chart.height - chart.margin.bottom - chart.margin.top}px`}
			style:left={`${chart.margin.left}px`}
			style:width={`${chart.width - chart.margin.left - chart.margin.right}px`}
			style:bottom={`${chart.margin.bottom + 9}px`}
		/>
		<div class="note">
			{selected === null
				? 'Successful HTTPS requests only.'
				: formatDomainDateTime(point.timestamp) + ' · ' + value}
		</div>
	{:else if container.width > 0}<p>No successful responses to chart.</p>{/if}
</div>

<style>
	.trend {
		--axis-size: 12px;
		position: relative;
		margin-bottom: var(--space-6);
		font-size: var(--font-size-xs);
	}
	.trend :global(.chart-section) {
		margin-bottom: 0;
	}
	.trend-line {
		fill: none;
		stroke: var(--color-accent);
		stroke-width: 2.5;
		stroke-linejoin: round;
		stroke-linecap: round;
	}
	circle {
		fill: var(--color-accent);
	}
	strong {
		color: var(--color-accent);
		font-size: var(--font-size-lg);
		font-variant-numeric: tabular-nums;
	}
	input {
		position: absolute;
		margin: 0;
		width: auto;
		opacity: 0;
		cursor: crosshair;
		touch-action: pan-y;
	}
	.trend:has(input:focus-visible) :global(svg) {
		outline: 2px solid var(--color-text);
	}
	.note {
		color: var(--color-muted);
		position: absolute;
		top: 100%;
		padding-top: var(--space-1);
		font-variant-numeric: tabular-nums;
	}
</style>
