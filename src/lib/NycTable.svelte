<script lang="ts">
	import DataTable, { type DataTableColumn } from './DataTable.svelte';
	import type { NycPlace } from './nycList';
	import { isYes, getPlaceTier, tiers, tierColors } from './nycList';

	type Props = {
		places: NycPlace[];
		totalCount: number;
		searchQuery: string;
		showClosed: boolean;
		tierFilter: string[];
		onPlaceSelect?: (place: NycPlace) => void;
	};

	let {
		places,
		totalCount,
		searchQuery = $bindable(''),
		showClosed = $bindable(false),
		tierFilter = $bindable([]),
		onPlaceSelect
	}: Props = $props();

	const columns: DataTableColumn<NycPlace>[] = [
		{ key: 'name', label: 'Name', sortable: true },
		{ key: 'address', label: 'Address', sortable: true },
		{ key: 'tier', label: 'Tier' },
		{ key: 'notes', label: 'Notes' }
	];

	const toggleTier = (tier: string) => {
		if (tierFilter.includes(tier)) {
			tierFilter = tierFilter.filter((t) => t !== tier);
		} else {
			tierFilter = [...tierFilter, tier];
		}
	};

	const rowClass = (place: NycPlace) => (isYes(place.isClosed) ? 'closed' : undefined);
	const handleRowClick = $derived(onPlaceSelect);
</script>

<DataTable
	rows={places}
	compactRows
	{columns}
	heading="Places"
	headingId="nyc-table-title"
	countText="{places.length} of {totalCount} places"
	initialSortKey="name"
	initialSortDirection="asc"
	onRowClick={handleRowClick}
	{rowClass}
>
	{#snippet controls()}
		<input
			type="search"
			aria-label="Search by name, address or notes"
			placeholder="Search places…"
			bind:value={searchQuery}
			class="search-input"
		/>
		<div class="filter-row">
			<div class="tier-filters">
				{#each tiers as tier}
					<button
						type="button"
						class="filter-btn"
						aria-pressed={tierFilter.includes(tier.key)}
						class:active={tierFilter.includes(tier.key)}
						onclick={() => toggleTier(tier.key)}
					>
						<i style:background={tier.color}></i>{tier.label}
					</button>
				{/each}
			</div>
			<label class="closed-toggle">
				<input type="checkbox" bind:checked={showClosed} />
				Show closed
			</label>
		</div>
	{/snippet}

	{#snippet row(place: NycPlace)}
		<td data-label="Name"
			><span
				>{#if place.lat != null && place.lng != null}<button
						class="place"
						type="button"
						onclick={(e) => {
							e.stopPropagation();
							onPlaceSelect?.(place);
						}}>{place.name}</button
					>{:else}{place.name}{/if}{#if isYes(place.isClosed)}
					(closed){/if}</span
			></td
		>
		<td data-label="Address">{place.address}</td>
		<td data-label="Tier"
			><span class="tier"
				><i style:background={tierColors[getPlaceTier(place)]}></i>{getPlaceTier(place)}</span
			></td
		>
		<td data-label="Notes">{place.notes}</td>
	{/snippet}
</DataTable>

<style>
	.search-input {
		width: 100%;
		padding: var(--space-3);
		border: 1px solid var(--color-line);
		border-radius: 4px;
		font-size: var(--font-size-base);
		font-family: inherit;
		background: var(--color-background);
		color: var(--color-text);
		margin-bottom: var(--space-3);
	}

	.search-input:focus {
		outline: 2px solid var(--color-accent);
		outline-offset: -1px;
	}

	.filter-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-3);
		flex-wrap: wrap;
	}

	.tier-filters {
		flex-wrap: wrap;
		display: flex;
		gap: var(--space-2);
	}

	.filter-btn {
		min-height: 40px;
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
		padding: var(--space-1) var(--space-3);
		border: 1px solid var(--color-line);
		border-radius: 999px;
		background: var(--color-background);
		color: var(--color-muted);
		font-size: var(--font-size-xs);
		font-family: inherit;
		cursor: pointer;
	}

	.filter-btn.active {
		background: var(--color-text);
		color: var(--color-background);
		border-color: var(--color-text);
	}

	.closed-toggle {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		color: var(--color-muted);
		font-size: var(--font-size-xs);
		cursor: pointer;
	}

	i {
		display: inline-block;
		border-radius: 50%;
		width: 10px;
		height: 10px;
		outline: 1px solid var(--color-background);
	}
	.tier {
		white-space: nowrap;
		min-width: max-content;
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
		text-transform: capitalize;
		font-size: var(--font-size-xs);
	}
	.place {
		background: none;
		color: inherit;
		font: inherit;
		font-weight: 650;
		border: none;
		padding: 0;
		text-align: left;
		cursor: pointer;
		overflow-wrap: anywhere;
	}
	.place:hover,
	.place:focus-visible {
		color: var(--color-accent);
		text-decoration: underline;
	}
	@container (max-width: 440px) {
		.tier-filters {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			width: 100%;
		}
		.filter-btn {
			justify-content: center;
			padding-inline: var(--space-1);
		}
	}
</style>
