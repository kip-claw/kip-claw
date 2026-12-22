<script lang="ts">
	import ChartFrame from './ChartFrame.svelte';
	import { buildSearchChart } from './searchDiagnostics';
	import { createContainerWidth } from './useContainerWidth.svelte';
	type Props = { times: (number | null)[]; title: string; chartId: string };
	let { times, title, chartId }: Props = $props();
	const container = createContainerWidth(true);
	const chart = $derived(
		container.width > 0 && times.length ? buildSearchChart(times, container.width) : null
	);
</script>

<div use:container.action class="chart-container">
	{#if chart}
		<ChartFrame
			chart={chart.frame}
			{chartId}
			heading={title}
			{title}
			desc={chart.bars.map((bar) => bar.title).join('; ')}
			axisTitle="Seconds per test"
		>
			{#snippet legend()}
				<span><i></i> Results returned</span>
				<span><b aria-hidden="true">×</b> No results</span>
			{/snippet}
			{#each chart.bars as bar}
				{#if bar.y === null}
					<path
						transform={`translate(${bar.center},${chart.baseline - 10})`}
						d="M-4,-4L4,4M-4,4L4,-4"><title>{bar.title}</title></path
					>
				{:else}
					<rect
						x={bar.center - bar.width / 2}
						y={bar.y}
						width={bar.width}
						height={chart.baseline - bar.y}><title>{bar.title}</title></rect
					>
				{/if}
			{/each}
		</ChartFrame>
	{/if}
</div>

<style>
	.chart-container {
		min-height: 360px;
	}
	rect {
		fill: var(--chart-series);
	}
	i {
		background: var(--chart-series);
		width: 12px;
		height: 10px;
		border-radius: 2px;
	}
	path {
		stroke: var(--color-text);
		stroke-width: var(--chart-stroke);
	}
	b {
		font-size: var(--font-size-lg);
		line-height: 1;
		color: var(--color-text);
	}
</style>
