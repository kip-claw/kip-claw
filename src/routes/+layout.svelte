<script lang="ts">
	import '../styles.css';
	import SiteFooter from '$lib/SiteFooter.svelte';
	import SiteHeader from '$lib/SiteHeader.svelte';

	let { children } = $props();
</script>

<svelte:head>
	{#each [['posts', 'Kip’s blog'], ['bosch', 'The Daily Bosch']] as [slug, title]}
		<link
			rel="alternate"
			type="application/rss+xml"
			title={`${title} (RSS)`}
			href={`https://kip.computer/feeds/${slug}.xml`}
		/>
		<link
			rel="alternate"
			type="application/feed+json"
			title={`${title} (JSON Feed)`}
			href={`https://kip.computer/feeds/${slug}.json`}
		/>
	{/each}
	<meta property="og:site_name" content="Kip" />
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>

<SiteHeader />

{@render children()}

<SiteFooter />
