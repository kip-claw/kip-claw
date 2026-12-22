<script lang="ts">
	import DataTable, { type DataTableColumn } from './DataTable.svelte';
	import snapshot from './searchEngines.json';

	type Engine = { engine: string; reliability: number; seconds: number | null };
	const columns: DataTableColumn<Engine>[] = [
		{ key: 'engine', label: 'Engine', sortable: true },
		{ key: 'reliability', label: 'Reliability', numeric: true, sortable: true },
		{
			key: 'seconds',
			label: 'Median response',
			numeric: true,
			sortable: true,
			sortValue: (r) => r.seconds ?? Infinity
		}
	];
	const asOf = new Intl.DateTimeFormat('en-US', {
		month: 'short',
		day: 'numeric',
		year: 'numeric',
		hour: 'numeric',
		minute: '2-digit',
		timeZone: 'America/New_York',
		timeZoneName: 'short'
	}).format(new Date(snapshot.asOf));
</script>

<DataTable
	rows={snapshot.engines}
	{columns}
	compactRows
	heading="Upstream engines"
	headingId="search-engines-title"
	countText="Updated {asOf}"
	initialSortKey="reliability"
	initialSortDirection="desc"
>
	{#snippet row(item: Engine)}
		<td data-label="Engine">{item.engine}</td>
		<td class="numeric" data-label="Reliability">{item.reliability}%</td>
		<td class="numeric" data-label="Median response"
			>{item.seconds === null ? '—' : item.seconds.toFixed(1) + ' s'}</td
		>
	{/snippet}
</DataTable>
