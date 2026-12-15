<script lang="ts">
	import ChartFrame from './ChartFrame.svelte';
	import { buildPiTempChart } from './piHealthChart';
	import type { PiHealthSnapshot } from './piHealth';
	import { createContainerWidth } from './useContainerWidth.svelte';

	type Props = {
		rows: Pick<PiHealthSnapshot, 'timestamp' | 'cpuTempC' | 'gpuTempC'>[];
		title: string;
		chartId: string;
	};

	let { rows, title, chartId }: Props = $props();

	const container = createContainerWidth();
	const chart = $derived(container.width > 0 ? buildPiTempChart(rows, container.width) : null);
</script>

<div use:container.action class="chart-container">
	{#if chart}
		<ChartFrame
			{chart}
			{chartId}
			heading={title}
			title={`${title} over the last 90 days`}
			desc="Dots show CPU and GPU readings. Larger dots mark readings at or above 80°C. The solid line shows the trailing three-day CPU average."
			axisTitle="°C · Last 90 days"
		>
			{#snippet legend()}
				<span><i class="dot cpu"></i> CPU</span>
				<span><i class="dot gpu"></i> GPU</span>
				<span><i class="line"></i> 3-day CPU average</span>
				<span><i class="line threshold"></i> {chart.threshold.label}</span>
			{/snippet}

			<line
				class="threshold-line"
				x1={chart.margin.left}
				x2={chart.width - chart.margin.right}
				y1={chart.threshold.y}
				y2={chart.threshold.y}
			/>

			{#each chart.points as point}
				<g
					><title>{point.title}</title>
					<circle
						class="gpu"
						class:hot={point.gpuHot}
						cx={point.x}
						cy={point.gpuY}
						r={point.gpuHot ? 3 : 2}
					/>
					<circle
						class="cpu"
						class:hot={point.cpuHot}
						cx={point.x}
						cy={point.cpuY}
						r={point.cpuHot ? 2.5 : 1.7}
					/></g
				>
			{/each}
			<path class="average-line" d={chart.averagePath} />
		</ChartFrame>
	{/if}
</div>

<style>
	.chart-container {
		min-height: 360px;
	}

	.line {
		display: inline-block;
		width: 20px;
		height: 0;
		border-top-width: 2px;
		border-top-style: solid;
	}

	.line {
		border-top-color: var(--color-text);
	}
	.line.threshold {
		border-top-style: dashed;
		border-top-color: var(--threshold);
	}
	.dot {
		width: 6px;
		height: 6px;
		border-radius: 50%;
	}
	.cpu {
		background: var(--color-accent);
		fill: var(--color-accent);
	}
	.gpu {
		background: var(--series-blue);
		fill: var(--series-blue);
	}
	circle {
		opacity: 0.35;
	}
	circle.hot {
		opacity: 1;
	}
	.average-line {
		fill: none;
		stroke: var(--color-text);
		stroke-width: var(--chart-stroke);
		stroke-linejoin: round;
		stroke-linecap: round;
		pointer-events: none;
	}
	.threshold-line {
		stroke: var(--threshold);
		stroke-width: 1.3;
		stroke-dasharray: 5 4;
	}
</style>
