<script lang="ts">
	import ChartFrame from './ChartFrame.svelte';
	import { buildHumidityChart } from './humidityChart';
	import type { BovedaChange, HumidityReading } from './humidor';
	import { createContainerWidth } from './useContainerWidth.svelte';

	type Props = {
		readings: HumidityReading[];
		bovedaChanges?: BovedaChange[];
	};

	let { readings, bovedaChanges = [] }: Props = $props();

	const container = createContainerWidth();
	const chart = $derived(
		container.width > 0 ? buildHumidityChart(readings, container.width, bovedaChanges) : null
	);
</script>

<div use:container.action class="chart-container">
	{#if chart}
		<ChartFrame
			{chart}
			chartId="humidity-chart"
			heading="Relative humidity"
			title="Recent relative humidity in the humidor"
			desc="Dots show individual readings. Larger dots fall outside the shaded 65–72% target. The line shows the trailing 24-hour average and breaks when readings are sparse."
			axisTitle="% RH"
		>
			{#snippet legend()}
				<span><i class="dot"></i> Reading</span>
				<span><i class="line"></i> 24-hour average</span>
				<span><i class="band"></i> Target: {chart.targetMin}–{chart.targetMax}%</span>
				{#if chart.changes.length}<span><i class="line change"></i> Packs changed</span>{/if}
			{/snippet}

			{#snippet background()}
				<rect
					class="target-band"
					x={chart.margin.left}
					width={chart.width - chart.margin.left - chart.margin.right}
					y={chart.targetTop}
					height={chart.targetHeight}
				/>
			{/snippet}

			{#each chart.changes as change}
				<line
					class="pack-change"
					x1={change.x}
					x2={change.x}
					y1={chart.margin.top}
					y2={chart.height - chart.margin.bottom}><title>{change.title}</title></line
				>
			{/each}
			{#each chart.points as point}
				<circle
					class="reading"
					class:outside={point.outside}
					cx={point.x}
					cy={point.y}
					r={point.outside ? 2.5 : 1.7}><title>{point.title}</title></circle
				>
			{/each}
			<path class="average-line" d={chart.averagePath} />
		</ChartFrame>
	{/if}
</div>

<style>
	.chart-container {
		min-height: 360px;
		--axis-size: 12px;
	}
	.chart-container :global(.legend) {
		flex-wrap: wrap;
	}
	.dot {
		width: 6px;
		height: 6px;
		border-radius: 50%;
		background: var(--color-accent);
	}
	.line {
		width: 20px;
		border-top: 2px solid var(--color-text);
	}
	.line.change {
		border-top: 2px dashed var(--threshold, #b35b05);
	}
	.band {
		width: 20px;
		height: 10px;
		background: var(--series-blue, #2b6cb0);
		opacity: 0.16;
	}
	.target-band {
		fill: var(--series-blue, #2b6cb0);
		fill-opacity: 0.12;
	}
	.pack-change {
		stroke: var(--threshold, #b35b05);
		stroke-width: 1.5;
		stroke-dasharray: 5 4;
	}
	.reading {
		fill: var(--color-accent);
		opacity: 0.35;
	}
	.reading.outside,
	.reading:hover {
		opacity: 1;
	}
	.average-line {
		fill: none;
		stroke: var(--color-text);
		stroke-width: 2.5;
		stroke-linecap: round;
		stroke-linejoin: round;
		pointer-events: none;
	}
</style>
