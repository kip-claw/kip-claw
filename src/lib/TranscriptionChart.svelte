<script lang="ts">
	import ChartFrame from './ChartFrame.svelte';
	import { buildTranscriptionChart, groupTranscriptions } from './transcriptionChart';
	import type { TranscriptionRequest } from './transcriptionDiagnostics';
	import { createContainerWidth } from './useContainerWidth.svelte';

	type Props = { rows: TranscriptionRequest[]; title: string; chartId: string };
	let { rows, title, chartId }: Props = $props();
	const container = createContainerWidth(true);
	const daily = $derived(groupTranscriptions(rows));
	const chart = $derived(
		container.width > 0 ? buildTranscriptionChart(daily, container.width) : null
	);
</script>

<div use:container.action class="chart-container">
	{#if chart}
		<ChartFrame
			{chart}
			{chartId}
			heading={title}
			title={`${title} over time`}
			desc="Daily median and p95 real-time factor for successful voice transcriptions. Gaps mark days without successful measurements. A value of 0.10× means one minute of audio took six seconds to transcribe."
			axisTitle="Real-time factor"
		>
			{#snippet legend()}
				<span><i class="line median"></i> Daily median</span>
				<span><i class="line p95"></i> 95th percentile</span>
			{/snippet}
			<path class="p95-line" d={chart.p95Path} />
			<path class="median-line" d={chart.medianPath} />
			{#each chart.points as point}
				<circle class="high" cx={point.x} cy={point.p95Y} r="3"><title>{point.title}</title></circle
				>
				<circle cx={point.x} cy={point.y} r="2.5"><title>{point.title}</title></circle>
			{/each}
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
		border-top: 2px solid;
	}
	.line.median,
	.median-line {
		border-color: var(--color-accent);
		stroke: var(--color-accent);
	}
	.line.p95,
	.p95-line {
		border-color: var(--series-blue);
		stroke: var(--series-blue);
	}
	.median-line,
	.p95-line {
		fill: none;
		stroke-width: 2;
	}
	circle {
		fill: var(--color-accent);
		opacity: 0.8;
	}
	circle.high {
		fill: var(--series-blue);
	}
</style>
