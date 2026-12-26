<script lang="ts" generics="T">
	import { untrack, type Snippet } from 'svelte';

	export type DataTableColumn<T> = {
		key: string;
		label: string;
		sortable?: boolean;
		numeric?: boolean;
		sortValue?: (row: T) => string | number;
	};

	type Props<T> = {
		rows: T[];
		columns: DataTableColumn<T>[];
		heading: string;
		headingId: string;
		countText?: string;
		constrainBodyHeight?: boolean;
		compactRows?: boolean;
		initialSortKey?: string;
		initialSortDirection?: 'asc' | 'desc';
		onRowClick?: (row: T) => void;
		rowClass?: (row: T) => string | undefined;
		controls?: Snippet<[string | undefined, 'asc' | 'desc', (column: DataTableColumn<T>) => void]>;
		row: Snippet<[T]>;
	};

	let {
		rows,
		columns,
		heading,
		headingId,
		countText,
		constrainBodyHeight = true,
		compactRows = false,
		initialSortKey,
		initialSortDirection = 'asc',
		onRowClick,
		rowClass,
		controls,
		row
	}: Props<T> = $props();

	let sortKey = $state<string | undefined>(untrack(() => initialSortKey));
	let sortDirection = $state<'asc' | 'desc'>(untrack(() => initialSortDirection));

	const columnByKey = $derived(new Map(columns.map((c) => [c.key, c])));

	const defaultSortValue = (r: T, key: string): string | number => {
		const value = (r as Record<string, unknown>)[key];
		if (typeof value === 'number') return value;
		return String(value ?? '');
	};

	const sortedRows = $derived.by(() => {
		if (!sortKey) return rows;
		const column = columnByKey.get(sortKey);
		if (!column) return rows;
		const dir = sortDirection === 'asc' ? 1 : -1;
		const getValue = column.sortValue ?? ((r: T) => defaultSortValue(r, sortKey!));
		// Parse dates and other computed keys once per row, not once per comparison.
		return rows
			.map((row) => ({ row, value: getValue(row) }))
			.sort(({ value: av }, { value: bv }) => {
				if (typeof av === 'number' && typeof bv === 'number') {
					return (av - bv) * dir;
				}
				return String(av).localeCompare(String(bv)) * dir;
			})
			.map(({ row }) => row);
	});

	const sortBy = (column: DataTableColumn<T>) => {
		if (!column.sortable) return;
		if (sortKey === column.key) {
			sortDirection = sortDirection === 'asc' ? 'desc' : 'asc';
			return;
		}
		sortKey = column.key;
		sortDirection = 'asc';
	};
</script>

<section class="table-section" class:compact={compactRows} aria-labelledby={headingId}>
	<div class="table-heading">
		<h3 id={headingId}>{heading}</h3>
		{#if countText}
			<p class="count-text">{countText}</p>
		{/if}
	</div>

	{#if controls}
		<div class="controls">
			{@render controls(sortKey, sortDirection, sortBy)}
		</div>
	{/if}

	{#if compactRows}
		<div class="sort-controls">
			<label
				>Sort by <select
					value={sortKey}
					onchange={(e) => {
						const col = columnByKey.get(e.currentTarget.value);
						if (col && col.key !== sortKey) sortBy(col);
					}}
				>
					{#each columns.filter((c) => c.sortable) as col}<option value={col.key}
							>{col.label}</option
						>{/each}
				</select></label
			>
			<button
				type="button"
				onclick={() => (sortDirection = sortDirection === 'asc' ? 'desc' : 'asc')}
				>{sortDirection === 'asc' ? 'Ascending ↑' : 'Descending ↓'}</button
			>
		</div>
	{/if}
	<div class="table-frame" class:table-frame--unconstrained={!constrainBodyHeight}>
		<table>
			<thead>
				<tr>
					{#each columns as column}
						<th
							class:numeric={column.numeric}
							aria-sort={column.sortable && sortKey === column.key
								? sortDirection === 'asc'
									? 'ascending'
									: 'descending'
								: undefined}
						>
							{#if column.sortable}
								<button type="button" onclick={() => sortBy(column)}>
									<span>{column.label}</span>
									<span class="sort-mark" aria-hidden="true">
										{sortKey === column.key ? (sortDirection === 'asc' ? '↑' : '↓') : '↕'}
									</span>
								</button>
							{:else}
								{column.label}
							{/if}
						</th>
					{/each}
				</tr>
			</thead>
			<tbody>
				{#each sortedRows as r}
					<tr class={rowClass?.(r)} class:clickable={!!onRowClick} onclick={() => onRowClick?.(r)}>
						{@render row(r)}
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
</section>

<style>
	.table-section {
		margin-bottom: var(--space-8);
	}

	h3 {
		margin: 0;
		font-size: var(--font-size-xl);
		line-height: var(--line-height-snug);
	}

	.table-heading {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--space-4);
		margin-bottom: var(--space-3);
	}

	.table-heading p.count-text {
		margin: 0;
		color: var(--color-muted);
		font-size: var(--font-size-xs);
	}

	.controls {
		margin-bottom: var(--space-4);
	}

	.table-frame {
		overflow-x: auto;
		overflow-y: auto;
		max-height: 600px;
		border-top: 2px solid var(--color-text);
	}

	.table-frame--unconstrained {
		overflow-y: visible;
		max-height: none;
	}

	table {
		width: 100%;
		border-collapse: collapse;
		font-size: var(--font-size-sm);
	}

	:global(.table-section th),
	:global(.table-section td) {
		border-bottom: 1px solid var(--color-line);
		padding: var(--space-3) var(--space-2);
		text-align: left;
		vertical-align: top;
	}

	th {
		position: sticky;
		top: 0;
		background: var(--color-background);
		color: var(--color-muted);
		font-size: var(--font-size-2xs);
		font-weight: var(--font-weight-bold);
		text-transform: uppercase;
	}

	th button {
		display: inline-flex;
		align-items: center;
		gap: var(--space-1);
		padding: 0;
		border: 0;
		background: transparent;
		color: inherit;
		font: inherit;
		text-align: inherit;
		text-transform: inherit;
		cursor: pointer;
	}

	th button:hover {
		color: var(--color-text);
	}

	:global(.table-section .numeric) {
		text-align: right;
		font-variant-numeric: tabular-nums;
	}

	:global(.table-section .no-wrap) {
		white-space: nowrap;
	}

	.sort-mark {
		color: var(--color-accent);
		font-size: var(--font-size-xs);
	}

	tr.clickable {
		cursor: pointer;
	}

	tr.clickable:hover :global(td) {
		background: rgba(0, 0, 0, 0.03);
	}

	@media (max-width: 760px) {
		.table-section.compact {
			margin-top: var(--space-5);
		}

		.table-heading {
			align-items: flex-start;
			flex-direction: column;
			gap: var(--space-1);
		}
	}

	.compact {
		container-type: inline-size;
	}
	.compact :global(td) {
		overflow-wrap: anywhere;
	}
	.sort-controls {
		display: none;
	}
	@container (max-width: 680px) {
		.compact .sort-controls {
			display: flex;
			align-items: center;
			flex-wrap: wrap;
			gap: var(--space-2);
			font-size: var(--font-size-xs);
			margin-bottom: var(--space-3);
		}
		.sort-controls select,
		.sort-controls button {
			font: inherit;
			color: var(--color-text);
			background: var(--color-background);
			border: 1px solid var(--color-line);
			padding: var(--space-2);
			min-height: 40px;
			border-radius: var(--space-1);
		}
		.compact thead {
			position: absolute;
			clip-path: inset(50%);
			width: 1px;
			height: 1px;
			overflow: hidden;
		}
		.compact th button {
			visibility: hidden;
		}
		.compact table,
		.compact tbody {
			display: block;
		}
		.compact tr {
			display: grid;
			gap: var(--space-1);
			border-bottom: 1px solid var(--color-line);
			padding: var(--space-3) 0;
		}
		.compact tbody tr :global(td) {
			display: grid;
			grid-template-columns: 5rem minmax(0, 1fr);
			align-items: baseline;
			justify-items: start;
			gap: var(--space-2);
			padding: 0;
			border: 0;
			text-align: left;
			white-space: normal;
		}
		.compact tbody tr :global(td:empty) {
			display: none;
		}
		.compact tbody tr :global(td::before) {
			content: attr(data-label);
			font-size: var(--font-size-2xs);
			color: var(--color-muted);
			font-weight: 600;
		}
	}
</style>
