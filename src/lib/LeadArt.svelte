<script lang="ts">
	type Props = {
		src: string;
		width?: number;
		height?: number;
		largeWidth?: number;
		alt: string;
		caption: string;
	};

	let { src, alt, caption, width, height, largeWidth = 1200 }: Props = $props();
	const base = $derived(src.replace(/\.jpg$/, ''));
</script>

<figure class="lead-art">
	<picture>
		{#if base !== src && width && height}
			<source
				type="image/webp"
				srcset={`${base}-760.webp 760w, ${base}-1200.webp ${largeWidth}w`}
				sizes="(max-width: 760px) calc(100vw - 28px), (max-width: 800px) calc(100vw - 40px), 760px"
			/>
		{/if}
		<img {src} {alt} {width} {height} fetchpriority="high" />
	</picture>
	<figcaption>{caption}</figcaption>
</figure>

<style>
	.lead-art {
		margin: 0 0 var(--space-6);
	}

	img {
		display: block;
		width: 100%;
		height: auto;

		border-radius: var(--radius-card);
		box-shadow: var(--shadow-panel);
	}

	figcaption {
		margin-top: var(--space-2);
		color: var(--color-muted);
		font-size: var(--font-size-xs);
	}
</style>
