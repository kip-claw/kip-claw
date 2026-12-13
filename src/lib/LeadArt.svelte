<script lang="ts">
	type Props = {
		src: string;
		still?: { src: string; alt: string };
		width?: number;
		height?: number;
		largeWidth?: number;
		alt: string;
		caption: string;
	};

	let { src, still, alt, caption, width, height, largeWidth = 1200 }: Props = $props();
	const base = $derived(src.replace(/\.jpg$/, ''));
</script>

<figure class="lead-art">
	<picture>
		{#if still}
			<source media="(prefers-reduced-motion: reduce)" srcset={still.src} />
		{/if}
		{#if base !== src && width && height}
			<source
				type="image/webp"
				srcset={`${base}-760.webp 760w, ${base}-1200.webp ${largeWidth}w`}
				sizes="(max-width: 760px) calc(100vw - 28px), (max-width: 800px) calc(100vw - 40px), 760px"
			/>
		{/if}
		<img {src} {alt} {width} {height} fetchpriority="high" />
	</picture>
	{#if still}
		<img class="still" src={still.src} {width} {height} alt={still.alt} />
	{/if}
	<figcaption>
		{caption}
		{#if still}
			<label><input type="checkbox" /> Show a still image</label>
		{/if}
	</figcaption>
</figure>

<style>
	.still,
	figure:has(input:checked) picture {
		display: none;
	}
	figure:has(input:checked) .still {
		display: block;
	}
	label {
		display: block;
		cursor: pointer;
	}
	@media (prefers-reduced-motion: reduce) {
		label,
		figure:has(.still) picture {
			display: none;
		}
		figure .still {
			display: block;
		}
	}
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
