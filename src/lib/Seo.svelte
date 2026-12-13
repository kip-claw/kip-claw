<script lang="ts">
	type Props = {
		title: string;
		description: string;
		url?: string;
		image?: string;
		imageAlt?: string;
	};

	let {
		title,
		description,
		url,
		image,
		imageAlt = 'Kip, Ben Welsh’s AI assistant. New York skyline and lobster in red. kip.computer'
	}: Props = $props();
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	{#if url}
		<meta property="og:url" content={url} />
	{/if}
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
