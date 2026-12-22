<script lang="ts">
	import ChartFrame from './ChartFrame.svelte';
	import { createContainerWidth } from './useContainerWidth.svelte';
	import { periodChart, periods, type Period, type Frequency } from './periodChart';
	let {
		rows,
		frequency,
		chartId,
		heading,
		axisTitle,
		unit,
		note
	}: {
		rows: Period[];
		frequency: Frequency;
		chartId: string;
		heading: string;
		axisTitle: string;
		unit?: string;
		note?: string;
	} = $props();
	const container = createContainerWidth();
	const series = $derived(periods(rows, frequency));
	const chart = $derived(
		container.width > 0 && series.length
			? periodChart(series, frequency, Math.round(container.width))
			: null
	);
	const daily = $derived(frequency === 'day');
	const averageLabel = $derived(daily ? '7-day average' : '12-month average');
	const dateFormat = $derived(
		new Intl.DateTimeFormat('en-US', {
			year: 'numeric',
			month: 'short',
			day: daily ? 'numeric' : undefined
		})
	);
	let selected = $state<number | null>(null);
	const point = $derived(chart?.points[selected ?? -1] ?? chart?.points.at(-1));
	const value = $derived(
		point?.value == null
			? 'No data'
			: point.value.toLocaleString('en-US', { maximumFractionDigits: 2 })
	);
	const average = $derived(
		point?.average == null
			? '—'
			: point.average.toLocaleString('en-US', {
					minimumFractionDigits: 1,
					maximumFractionDigits: 1
				})
	);
	function inspect(event: PointerEvent) {
		if (!chart) return;
		const box = (event.currentTarget as HTMLInputElement).getBoundingClientRect();
		selected = Math.max(
			0,
			Math.min(
				series.length - 1,
				Math.floor(((event.clientX - box.left) * series.length) / box.width)
			)
		);
	}
</script>

<div class="period" use:container.action>
	{#if chart && point}
		<ChartFrame
			{chart}
			{heading}
			{chartId}
			{axisTitle}
			title={heading + ' and ' + averageLabel}
			desc={note ?? heading}
		>
			{#snippet legend()}<span>{dateFormat.format(point.date)}</span><span
					><i></i>{value} {unit ?? (daily ? 'mi' : 'tweets')}</span
				><span>{averageLabel} <strong>{average}</strong></span>{/snippet}
			{#each chart.points as p}
				{#if p.value}<rect
						x={p.x - chart.step * 0.4}
						y={p.y}
						width={chart.step * 0.8}
						height={chart.baseline - p.y}
					/>{/if}
			{/each}
			<path d={chart.path} />
			{#if selected !== null}<line
					x1={point.x}
					x2={point.x}
					y1={chart.margin.top}
					y2={chart.baseline}
				/>{/if}
			{#if point.lineY !== null}<circle cx={point.x} cy={point.lineY} r="4" />{/if}
		</ChartFrame>
		<input
			type="range"
			min="0"
			max={series.length - 1}
			value={selected ?? series.length - 1}
			aria-label={'Explore ' + heading.toLowerCase()}
			aria-valuetext={dateFormat.format(point.date) +
				': ' +
				value +
				' ' +
				axisTitle +
				', ' +
				averageLabel +
				' ' +
				average}
			oninput={(e) => (selected = e.currentTarget.valueAsNumber)}
			onpointermove={inspect}
			onpointerdown={inspect}
			onpointerleave={(e) => {
				if (e.pointerType === 'mouse' && !e.currentTarget.matches(':focus-visible'))
					selected = null;
			}}
			onblur={() => (selected = null)}
			style:left={chart.margin.left + 'px'}
			style:width={chart.step * series.length + 'px'}
			style:height={chart.baseline - chart.margin.top + 'px'}
			style:bottom={chart.margin.bottom + 9 + 'px'}
		/>
	{:else if container.width > 0}<p>No data to chart.</p>{/if}
</div>
{#if note}<p class="note">{note}</p>{/if}

<style>
	.period {
		container-type: inline-size;
		position: relative;
		min-width: 0;
	}
	.period :global(.chart-section) {
		margin-bottom: 0;
	}
	.period :global(.legend) {
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--space-1) var(--space-3);
		font-variant-numeric: tabular-nums;
	}
	i {
		width: 9px;
		height: 12px;
		background: var(--chart-bar);
	}
	rect {
		fill: var(--chart-bar);
	}
	path {
		fill: none;
		stroke: var(--chart-series);
		stroke-width: var(--chart-stroke);
		stroke-linejoin: round;
		stroke-linecap: round;
	}
	line {
		stroke: var(--color-text);
		stroke-dasharray: 3 3;
	}
	circle {
		fill: var(--chart-series);
		stroke: var(--color-background);
		stroke-width: 1.5;
	}
	strong {
		color: var(--chart-series);
		font-size: var(--font-size-lg);
	}
	input {
		position: absolute;
		margin: 0;
		opacity: 0;
		cursor: crosshair;
		touch-action: pan-y;
	}
	.period:has(input:focus-visible) :global(svg) {
		outline: 2px solid var(--color-text);
	}
	.period + p.note {
		margin: var(--space-2) 0 var(--space-6);
		font-size: var(--font-size-xs);
		color: var(--color-muted);
	}
	@container (max-width: 455px) {
		.period :global(.legend) {
			display: grid;
			grid-template-columns: auto auto;
		}
		.period :global(.legend span:last-child) {
			grid-column: 1/-1;
		}
	}
	@container (min-width:456px) and (max-width:700px) {
		.period :global(.chart-heading) {
			flex-direction: column;
			align-items: flex-start;
			gap: var(--space-2);
		}
	}
	.period:empty {
		min-height: 390px;
	}
</style>
