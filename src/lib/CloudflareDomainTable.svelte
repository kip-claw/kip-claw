<script lang="ts">
	import DataTable, { type DataTableColumn } from './DataTable.svelte';
	import { validResponse, type CloudflareDomainCheck as Check } from './cloudflareDomains';
	let { domains }: { domains: Check[] } = $props();
	const name = (d: Check) => d.label.replace(/^https?:\/\//, '').replace(/\/$/, '');
	const columns: DataTableColumn<Check>[] = [
		{ key: 'label', label: 'Website', sortable: true, sortValue: name },
		{
			key: 'status',
			label: 'Status',
			sortable: true,
			sortValue: (d) => ({ fail: 0, warn: 1, ok: 2 })[d.status]
		},
		{
			key: 'responseMs',
			label: 'Response',
			sortable: true,
			numeric: true,
			sortValue: (d) => (validResponse(d) ? d.responseMs! : -1)
		},
		{
			key: 'pingAvgMs',
			label: 'Ping',
			sortable: true,
			numeric: true,
			sortValue: (d) => d.pingAvgMs ?? -1
		},
		{
			key: 'tlsDaysLeft',
			label: 'Certificate',
			sortable: true,
			numeric: true,
			sortValue: (d) => d.tlsDaysLeft ?? -Infinity
		}
	];
	function status(d: Check) {
		if (d.status === 'ok') return 'Healthy';
		if (!d.dnsOk) return 'DNS failed';
		if (!d.httpsOk) {
			if (d.httpStatus) return `HTTP ${d.httpStatus}`;
			if (/timed out|timeout/i.test(d.error)) return 'Timed out';
			if (/refused/i.test(d.error)) return 'Connection refused';
			return 'HTTPS failed';
		}
		if (!d.pingOk) return 'No ping reply';
		return d.status === 'warn' ? 'Warning' : 'Failed';
	}
</script>

<div class="sites">
	<DataTable
		rows={domains}
		{columns}
		heading="By website"
		headingId="domain-table-title"
		countText="Certificate shows days until expiry."
		constrainBodyHeight={false}
		initialSortKey="status"
	>
		{#snippet controls(key, dir, sort)}<div class="mobile">
				<label
					>Sort by <select
						value={key}
						onchange={(event) => {
							const column = columns.find((c) => c.key === event.currentTarget.value);
							if (column) sort(column);
						}}
						>{#each columns as col}<option value={col.key}>{col.label}</option>{/each}</select
					></label
				><button type="button" onclick={() => sort(columns.find((c) => c.key === key)!)}
					>{dir === 'asc' ? 'Ascending ↑' : 'Descending ↓'}</button
				>
			</div>{/snippet}
		{#snippet row(d: Check)}
			<td class="name"><a href={d.target}>{name(d)}</a></td>
			<td class="state" data-status={d.status}>{status(d)}</td>
			<td class="numeric"
				><span>Response</span>{validResponse(d) ? `${Math.round(d.responseMs!)} ms` : '—'}</td
			>
			<td class="numeric"
				><span>Ping</span>{d.pingAvgMs === null ? '—' : `${d.pingAvgMs.toFixed(1)} ms`}</td
			>
			<td class="numeric"
				><span>Certificate</span>{d.tlsDaysLeft === null
					? '—'
					: d.tlsDaysLeft < 0
						? 'Expired'
						: `${d.tlsDaysLeft} ${d.tlsDaysLeft === 1 ? 'day' : 'days'}`}</td
			>
		{/snippet}
	</DataTable>
</div>

<style>
	.sites {
		padding-top: var(--space-4);
		container-type: inline-size;
	}
	.name {
		overflow-wrap: anywhere;
		font-weight: var(--font-weight-bold);
	}
	.state {
		color: var(--color-accent-secondary);
	}
	.state[data-status='warn'] {
		color: #865400;
		font-weight: bold;
	}
	.state[data-status='fail'] {
		color: var(--color-accent);
		font-weight: bold;
	}
	.numeric {
		white-space: nowrap;
	}
	.numeric span,
	.mobile {
		display: none;
	}
	@container (max-width:780px) {
		.sites :global(.table-frame table),
		.sites :global(tbody) {
			display: block;
		}
		.sites :global(thead) {
			position: absolute;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip-path: inset(50%);
			visibility: hidden;
		}
		.sites :global(tbody tr) {
			display: grid;
			grid-template-columns: repeat(3, minmax(0, 1fr));
			gap: var(--space-1);
			padding: var(--space-3) 0;
			border-bottom: 1px solid var(--color-line);
		}
		.sites :global(tbody tr td) {
			border: 0;
			padding: 0;
			text-align: left;
		}
		.name,
		.state {
			grid-column: 1/-1;
		}
		.state {
			font-size: var(--font-size-xs);
		}
		.numeric span {
			display: block;
			color: var(--color-muted);
			font-size: var(--font-size-2xs);
			margin-top: var(--space-1);
		}
		.mobile {
			display: flex;
			align-items: center;
			flex-wrap: wrap;
			gap: var(--space-2);
			font-size: var(--font-size-xs);
		}
		button,
		select {
			border: 1px solid var(--color-line);
			background: var(--color-background);
			font: inherit;
			color: var(--color-text);
			padding: var(--space-2);
			min-height: 40px;
		}
	}
	@container (min-width:540px) and (max-width:780px) {
		.name {
			grid-column: 1/3;
		}
		.state {
			grid-column: 3;
		}
	}
	@container (min-width:781px) {
		.sites :global(.controls) {
			display: none;
		}
		.name {
			width: 38%;
		}
	}
</style>
