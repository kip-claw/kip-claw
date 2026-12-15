<script lang="ts">
	import DataTable, { type DataTableColumn } from './DataTable.svelte';
	import type { Run } from './runs';
	import { parseRunDate, parseDistanceMiles } from './runs';

	type Props = {
		runs: Run[];
	};

	let { runs }: Props = $props();

	const columns: DataTableColumn<Run>[] = [
		{
			key: 'date',
			label: 'Date',
			sortable: true,
			sortValue: (r) => +parseRunDate(r.date)
		},
		{
			key: 'distance',
			label: 'Distance',
			sortable: true,
			numeric: true,
			sortValue: (r) => parseDistanceMiles(r.distance)
		},
		{ key: 'route', label: 'Route', sortable: true }
	];

	const formatDate = new Intl.DateTimeFormat('en-US', {
		month: 'short',
		day: 'numeric',
		year: 'numeric'
	});
</script>

<DataTable
	rows={runs}
	compactRows
	{columns}
	heading="Activity"
	headingId="runs-table-title"
	countText="{runs.length} runs logged"
	initialSortKey="date"
	initialSortDirection="desc"
>
	{#snippet row(run: Run)}
		<td data-label="Date" class="no-wrap">{formatDate.format(parseRunDate(run.date))}</td>
		<td data-label="Distance" class="numeric no-wrap"
			>{+parseDistanceMiles(run.distance).toFixed(2)} mi</td
		>
		<td data-label="Route">{run.route}</td>
	{/snippet}
</DataTable>
