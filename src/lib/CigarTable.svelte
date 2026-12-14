<script lang="ts">
	import DataTable, { type DataTableColumn } from './DataTable.svelte';
	import { daysAged, type Cigar } from './humidor';
	let { cigars, today }: { cigars: Cigar[]; today: string } = $props();
	type Row = Cigar & { age: number | null };
	const rows = $derived(cigars.map((c) => ({ ...c, age: daysAged(c.dateAdded, today) })));
	const date = new Intl.DateTimeFormat('en-US', {
		month: 'short',
		day: 'numeric',
		year: 'numeric',
		timeZone: 'UTC'
	});
	const columns: DataTableColumn<Row>[] = [
		{ key: 'maker', label: 'Maker', sortable: true },
		{ key: 'model', label: 'Model', sortable: true },
		{ key: 'wrapper', label: 'Wrapper', sortable: true },
		{ key: 'origin', label: 'Origin', sortable: true },
		{ key: 'size', label: 'Size', sortable: true },
		{
			key: 'gauge',
			label: 'Gauge',
			sortable: true,
			numeric: true,
			sortValue: (r) => Number(r.gauge)
		},
		{ key: 'dateAdded', label: 'Added', sortable: true },
		{ key: 'age', label: 'Days aged', sortable: true, numeric: true, sortValue: (r) => r.age ?? -1 }
	];
</script>

<div class="inventory">
	<DataTable
		{rows}
		{columns}
		heading="Inventory"
		headingId="cigar-table-title"
		initialSortKey="age"
		initialSortDirection="desc"
		constrainBodyHeight={false}
	>
		{#snippet controls(key, direction, sortBy)}
			<div class="sort">
				<label
					>Sort by <select
						value={key}
						onchange={(e) => sortBy(columns[e.currentTarget.selectedIndex])}
					>
						{#each columns as col}<option value={col.key}>{col.label}</option>{/each}
					</select></label
				>
				<button
					type="button"
					onclick={() => sortBy(columns.find((c) => c.key === key)!)}
					aria-label={`Sort ${direction === 'desc' ? 'ascending' : 'descending'}`}
					>{direction === 'desc' ? '↓ Descending' : '↑ Ascending'}</button
				>
			</div>
		{/snippet}
		{#snippet row(c: Row)}
			<td class="maker">{c.maker}</td>
			<td class="model">{c.model}</td>
			<td><span>Wrapper</span>{c.wrapper || '—'}</td>
			<td><span>Origin</span>{c.origin || '—'}</td>
			<td><span>Size</span>{c.size || '—'}</td>
			<td class="numeric"><span>Gauge</span>{c.gauge || '—'}</td>
			<td class="added"
				><span>Added</span>{c.age === null ? '—' : date.format(new Date(c.dateAdded))}</td
			>
			<td class="age numeric"><span>Days aged</span>{c.age ?? '—'}</td>
		{/snippet}
	</DataTable>
</div>

<style>
	.inventory {
		container-type: inline-size;
	}
	.inventory :global(.table-frame) {
		overflow: visible;
	}
	.inventory :global(.controls),
	td span {
		display: none;
	}
	.inventory :global(th) {
		white-space: nowrap;
		z-index: 1;
	}
	.inventory :global(th button) {
		min-height: 28px;
	}
	.inventory td {
		line-height: 1.4;
		overflow-wrap: anywhere;
	}
	.maker,
	.age {
		font-weight: var(--font-weight-bold);
	}
	.age {
		color: var(--color-accent);
	}
	.added {
		white-space: nowrap;
		font-variant-numeric: tabular-nums;
	}
	@container (max-width: 920px) {
		.inventory :global(.controls) {
			display: block;
		}
		.sort,
		.sort label {
			display: flex;
			align-items: center;
			gap: var(--space-2);
			flex-wrap: wrap;
			font-size: var(--font-size-sm);
		}
		.sort button,
		.sort select {
			font: inherit;
			background: transparent;
			color: var(--color-text);
			border: 1px solid var(--color-line);
			padding: var(--space-2);
			min-height: 44px;
			border-radius: var(--radius-card);
		}
		.inventory :global(thead) {
			display: none;
		}
		.inventory :global(table),
		.inventory :global(tbody) {
			display: block;
		}
		.inventory :global(tbody tr) {
			display: grid;
			grid-template-columns: repeat(5, minmax(0, 1fr));
			gap: var(--space-3);
			padding: var(--space-4) 0;
			border-bottom: 1px solid var(--color-line);
		}
		.inventory :global(tbody tr td) {
			border: 0;
			padding: 0;
			text-align: left;
		}
		.inventory td span {
			display: block;
			color: var(--color-muted);
			font-size: var(--font-size-2xs);
			font-weight: 600;
			text-transform: uppercase;
		}
		.maker {
			grid-column: 1/3;
			font-size: var(--font-size-base);
		}
		.model {
			grid-column: 3/5;
			font-size: var(--font-size-base);
		}
		.inventory :global(tbody tr td.age) {
			grid-column: 5;
			grid-row: 1;
			text-align: right;
			font-size: var(--font-size-xl);
		}
		@container (max-width: 650px) {
			.inventory :global(tbody tr) {
				grid-template-columns: minmax(0, 1fr) minmax(0, 0.6fr) minmax(96px, 1fr);
				gap: 0 var(--space-2);
			}
			.maker,
			.model {
				grid-column: 1/3;
			}
			.inventory :global(tbody tr td.age) {
				grid-column: 3;
				grid-row: 1/3;
			}
			.inventory :global(tbody tr td:nth-child(n + 3):not(.age)) {
				margin-top: var(--space-3);
			}
			.inventory :global(tbody tr td:nth-child(3)) {
				grid-column: 1/3;
			}
			.inventory :global(tbody tr td:nth-child(4)) {
				grid-column: 3;
			}
			.added {
				white-space: normal;
			}
		}
	}
</style>
