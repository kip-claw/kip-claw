<script lang="ts">
	import ChartFrame from './ChartFrame.svelte';
	import { buildHumidityChart } from './humidityChart';
	import type { BovedaChange, HumidityReading } from './humidor';
	import { createContainerWidth } from './useContainerWidth.svelte';
	import { bisector } from 'd3-array';
	let {
		readings,
		bovedaChanges = []
	}: { readings: HumidityReading[]; bovedaChanges?: BovedaChange[] } = $props();
	const container = createContainerWidth();
	const chart = $derived(
		container.width > 0 ? buildHumidityChart(readings, container.width, bovedaChanges) : null
	);
	const nearest = bisector<{ x: number }, number>((p) => p.x).center;
	let index = $state<number | null>(null);
	const active = $derived(index === null ? null : chart?.points[index]);
	function inspect(event: PointerEvent & { currentTarget: HTMLDivElement }) {
		if (!chart) return;
		const x = event.clientX - event.currentTarget.getBoundingClientRect().left + chart.margin.left;
		index = nearest(chart.points, x);
	}
	function navigate(event: KeyboardEvent) {
		if (!chart) return;
		const end = chart.points.length - 1;
		const current = index ?? end;
		switch (event.key) {
			case 'ArrowLeft':
			case 'ArrowDown':
				index = Math.max(0, current - 1);
				break;
			case 'ArrowRight':
			case 'ArrowUp':
				index = Math.min(end, current + 1);
				break;
			case 'Home':
				index = 0;
				break;
			case 'End':
				index = end;
				break;
			case 'Escape':
				index = null;
				break;
			default:
				return;
		}
		event.preventDefault();
	}
</script>

<div use:container.action class="chart-container">
	{#if chart && chart.points.length}
		{@const latest = chart.points[chart.points.length - 1]}
		{@const left = chart.margin.left}
		{@const right = chart.width - chart.margin.right}
		{@const bottom = chart.height - chart.margin.bottom}
		<ChartFrame
			{chart}
			chartId="humidity-chart"
			heading="Relative humidity"
			title="Relative humidity, 24-hour average"
			desc={`The latest average is ${latest.label}. The shaded range is 65–72%. Dashes connect readings separated by at least a day.`}
			axisTitle="24-hour average"
		>
			{#snippet background()}
				<rect
					class="target-band"
					x={left}
					width={right - left}
					y={chart.targetTop}
					height={chart.targetHeight}
				/>
			{/snippet}
			<text class="note" x={left + 8} y={chart.targetTop + chart.targetHeight - 10}
				>Ideal range: {chart.targetMin}–{chart.targetMax}%</text
			>
			{#each chart.changes as change}
				<path class="marker" d={`M${change.x},${chart.margin.top + 19}v14`} />
				<text
					class="note"
					text-anchor={change.x > (left + right) / 2 ? 'end' : 'start'}
					x={change.x}
					y={chart.margin.top + 13}
					>Packs changed · {change.label}<title>{change.title}</title></text
				>
			{/each}
			{#if chart.bridgePath}<path class="average-line bridge" d={chart.bridgePath}
					><title>Missing readings</title></path
				>{/if}
			<path class="average-line" d={chart.averagePath} />
			<circle class="end" cx={latest.x} cy={latest.y} r="3.5" />
			<text class="value" x={latest.x + 9} y={latest.y + 5}>{latest.label}</text>
			{#if active}<circle cx={active.x} cy={active.y} r="5" class="cursor" />{/if}
		</ChartFrame>
		<div
			class="inspect"
			role="slider"
			aria-label="Hourly humidity readings"
			aria-valuemin={1}
			aria-valuemax={chart.points.length}
			aria-valuenow={(index ?? chart.points.length - 1) + 1}
			aria-valuetext={active?.title ?? latest.title}
			tabindex="0"
			style:left={`${left}px`}
			style:right={`${chart.margin.right}px`}
			style:height={`${bottom - chart.margin.top}px`}
			style:bottom={`${chart.margin.bottom + 9}px`}
			onfocus={() => (index ??= chart.points.length - 1)}
			onblur={() => (index = null)}
			onkeydown={navigate}
			onpointermove={inspect}
			onpointerdown={inspect}
			onpointerleave={(e) => {
				if (e.pointerType === 'mouse') index = null;
			}}
		></div>
		{#if active}<div class="tooltip">{active.title}</div>{/if}
	{/if}
</div>

<style>
	.chart-container {
		position: relative;
		--axis-size: 12px;
		min-height: 320px;
		margin-bottom: var(--space-6);
	}
	.chart-container :global(.chart-section) {
		margin-bottom: 0;
	}

	.chart-container :global(.grid-line) {
		opacity: 0.55;
	}
	.chart-container :global(.y-label) {
		transform: translateX(5px);
	}
	.target-band {
		fill: var(--color-accent-secondary);
		fill-opacity: 0.07;
	}
	.note {
		font-size: var(--font-size-2xs);
		fill: var(--color-muted);
	}
	.marker {
		stroke: var(--color-muted);
	}
	.average-line {
		fill: none;
		stroke: var(--color-accent);
		stroke-width: 2.5;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.bridge {
		stroke-dasharray: 3 5;
		opacity: 0.65;
	}
	.end,
	.value,
	.cursor {
		fill: var(--color-accent);
	}
	.value {
		font-size: var(--font-size-sm);
		font-weight: var(--font-weight-bold);
	}
	.cursor {
		stroke: var(--color-background);
		stroke-width: 2;
	}
	.inspect {
		position: absolute;
		cursor: crosshair;
		touch-action: pan-y;
	}
	.tooltip {
		position: absolute;
		bottom: 287px;
		left: 0;
		right: 0;
		margin: auto;
		width: fit-content;
		max-width: 100%;
		background: var(--color-background);
		padding: var(--space-2);
		border: 1px solid var(--color-line);
		font-size: var(--font-size-xs);
		pointer-events: none;
	}
</style>
