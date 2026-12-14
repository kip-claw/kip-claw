<script lang="ts">
	import { formatDay } from './statsChart';
	import type { CronHeatmapRow } from './cronJobs';

	type Props = {
		rows: CronHeatmapRow[];
		dates: string[];
	};

	let { rows, dates }: Props = $props();

	const formatDate = (date: string) => formatDay(new Date(date + 'T00:00:00'));
</script>

<section class="heatmap-section" aria-labelledby="cron-heatmap-heading">
	<h3 id="cron-heatmap-heading">Last {dates.length} days</h3>
	<div class="legend" aria-label="Heatmap legend">
		<span><i class="dot-legend" data-status="ok"></i> OK</span>
		<span><i class="dot-legend" data-status="error"></i> Error</span>
		<span><i class="dot-legend" data-status="idle"></i> Idle</span>
	</div>
	<div class="heatmap-container">
		<div class="heatmap-grid" style={`--day-count: ${dates.length}`}>
			<div class="heatmap-header">
				<div class="job-name-col"></div>
				<div class="dates-row" aria-hidden="true">
					{#each dates as date, i}
						<span class="date-label" class:visible={i % 7 === 0}>
							{formatDate(date)}
						</span>
					{/each}
				</div>
			</div>
			{#each rows as row}
				<div class="heatmap-row">
					<div class="job-name" title={row.jobName}>{row.jobName}</div>
					<div class="cells-row">
						{#each row.cells as cell}
							<span
								class="cell"
								data-status={cell.status}
								title="{row.jobName} on {cell.date}: {cell.status}"
							></span>
						{/each}
					</div>
				</div>
			{/each}
		</div>
	</div>
</section>

<style>
	.heatmap-section {
		margin-bottom: var(--space-6);
	}

	h3 {
		font-size: var(--font-size-xl);
		line-height: var(--line-height-snug);
		margin: 0 0 var(--space-3);
	}

	.heatmap-container {
		width: 100%;
		overflow-x: auto;
	}

	.heatmap-grid {
		--job-col: 180px;
		--cell-size: 18px;
		--row-gap: 3px;
	}

	.heatmap-header,
	.heatmap-row {
		display: grid;
		grid-template-columns: var(--job-col) minmax(0, 1fr);
		align-items: center;
		gap: 0;
	}

	.heatmap-row {
		border-top: 1px solid var(--color-line);
		padding: var(--row-gap) 0;
	}

	.heatmap-header {
		margin-bottom: 2px;
		align-items: end;
	}

	.dates-row,
	.cells-row {
		display: grid;
		grid-template-columns: repeat(var(--day-count), minmax(0, 1fr));
		gap: 1px;
	}

	.date-label {
		text-align: center;
		font-size: 12px;
		white-space: nowrap;
		justify-self: center;
		font-variant-numeric: tabular-nums;
		color: var(--color-muted);
		visibility: hidden;
	}

	.date-label:first-child {
		justify-self: start;
	}
	.date-label:nth-last-child(-n + 3) {
		justify-self: end;
	}
	.date-label.visible {
		visibility: visible;
	}

	.job-name-col {
		min-height: 12px;
	}

	.job-name {
		font-size: var(--font-size-xs);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		padding-right: var(--space-3);
		line-height: 1.4;
	}

	.cell {
		height: var(--cell-size);
		border-radius: 2px;
		min-width: 0;
	}

	.cell[data-status='ok'] {
		background: var(--color-accent-secondary);
	}

	.cell[data-status='error'] {
		background: var(--color-accent);
	}

	.cell[data-status='idle'] {
		background: var(--color-line);
	}

	.legend {
		display: flex;
		gap: var(--space-4);
		margin-top: 0;
		margin-bottom: var(--space-2);
		font-size: var(--font-size-xs);
		color: var(--color-muted);
	}

	.legend span {
		display: flex;
		align-items: center;
		gap: var(--space-2);
	}

	.dot-legend {
		display: inline-block;
		width: 10px;
		height: 10px;
		border-radius: 2px;
	}

	.dot-legend[data-status='ok'] {
		background: var(--color-accent-secondary);
	}

	.dot-legend[data-status='error'] {
		background: var(--color-accent);
	}

	.dot-legend[data-status='idle'] {
		background: var(--color-line);
	}

	@media (max-width: 480px) {
		.date-label.visible:nth-child(even) {
			visibility: hidden;
		}
		.job-name {
			white-space: normal;
			overflow-wrap: anywhere;
			font-size: 12px;
		}
		.heatmap-row {
			align-items: stretch;
		}
		.cells-row {
			align-self: center;
		}
	}
	@media (max-width: 600px) {
		.heatmap-grid {
			--cell-size: 10px;
			--job-col: 36%;
		}
	}
</style>
