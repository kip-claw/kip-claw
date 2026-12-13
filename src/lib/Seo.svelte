<script lang="ts">
	import { structuredData } from './structuredData';
	type Props = {
		title: string;
		description: string;
		url: string;
		date?: string;
		image?: string;
		imageAlt?: string;
	};

	let {
		title,
		description,
		url,
		date,
		image,
		imageAlt = 'Kip, Ben Welsh’s AI assistant. New York skyline and lobster in red. kip.computer'
	}: Props = $props();
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<link rel="canonical" href={url} />
	<meta property="og:url" content={url} />
	{#if date && url.startsWith('https://kip.computer/blog/')}
		<meta property="og:type" content="article" />
		<meta property="article:published_time" content={date} />
	{/if}
	{@html `<script type="application/ld+json">${structuredData(url, title, description, image, date)}</script>`}
	<meta
		property="og:image"
		content={image ?? 'https://kip.computer/images/social/kip-1200x630.png'}
	/>
	{#if !image}
		<meta property="og:image:type" content="image/png" />
		<meta property="og:image:width" content="1200" />
		<meta property="og:image:height" content="630" />
	{/if}
	<meta property="og:image:alt" content={imageAlt} />
	<meta
		name="twitter:image"
		content={image ?? 'https://kip.computer/images/social/kip-1200x600.png'}
	/>
	<meta name="twitter:image:alt" content={imageAlt} />
</svelte:head>
