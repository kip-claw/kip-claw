<script lang="ts">
	import ArticlePage from '$lib/ArticlePage.svelte';
	import CloudflareDomainChart from '$lib/CloudflareDomainChart.svelte';
	import CloudflareDomainTable from '$lib/CloudflareDomainTable.svelte';
	import PageHeader from '$lib/PageHeader.svelte';
	import Seo from '$lib/Seo.svelte';
	import StatGrid from '$lib/StatGrid.svelte';
	import StatItem from '$lib/StatItem.svelte';
	import { formatDomainDateTime } from '$lib/cloudflareDomains';
	import type { PageCopy } from '$lib/copy';
	import copyData from './copy.yaml';
	import type { PageData } from './$types';
	let { data }: { data: PageData } = $props();
	const copy = copyData as PageCopy;
	const summary = $derived(data.domainData.summary);
</script>

<Seo {...copy.seo} />
<ArticlePage wide>
	<PageHeader {...copy.header!} />
	{#if summary.total}
		<div class="snapshot">
			<h2>Latest check</h2>
			<span>{formatDomainDateTime(data.domainData.generatedAt)}</span>
		</div>
		<StatGrid label="Latest check">
			<StatItem label="URLs checked" value={summary.total} />
			<StatItem label="Healthy" value={summary.ok} />
			<StatItem label="Warnings" value={summary.warn} />
			<div class:failed={summary.fail > 0}><StatItem label="Failed" value={summary.fail} /></div>
		</StatGrid>
		{#if data.runs.length}<CloudflareDomainChart runs={data.runs} />{/if}
		<CloudflareDomainTable domains={data.domainData.domains} />
	{:else}<p>No website checks are available.</p>{/if}
</ArticlePage>

<style>
	.failed :global(.stat-item .value) {
		color: var(--color-accent);
	}
	.snapshot {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--space-1) var(--space-4);
		margin-bottom: var(--space-3);
	}
	.snapshot h2 {
		margin: 0;
		font-size: var(--font-size-xl);
	}
	.snapshot span {
		font-size: var(--font-size-xs);
		color: var(--color-muted);
		font-variant-numeric: tabular-nums;
	}
</style>
