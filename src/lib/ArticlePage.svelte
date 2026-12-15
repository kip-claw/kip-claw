<script lang="ts">
	import type { Snippet } from 'svelte';

	let { children, wide = false }: { children: Snippet; wide?: boolean } = $props();
</script>

<main class="page article-page" class:article-page--wide={wide}>
	<article>
		{@render children()}
	</article>
</main>

<style>
	.article-page article {
		max-width: 760px;
	}

	.article-page--wide article {
		max-width: none;
	}

	.article-page article :global(p) {
		color: var(--color-muted);
		font-size: var(--font-size-lg);
		overflow-wrap: anywhere;
	}

	.article-page article :global(img) {
		display: block;
		max-width: 100%;
		height: auto;
	}

	.article-page article :global(.inline-photo) {
		margin: 0 0 var(--space-6);
	}

	.article-page article :global(.inline-photo figcaption) {
		margin-top: var(--space-2);
		color: var(--color-muted);
		font-size: var(--font-size-xs);
	}

	.article-page :global(h2) {
		margin: 34px 0 10px;
		font-size: var(--font-size-3xl);
	}

	.article-page :global(h2 + p),
	.article-page :global(h3 + p),
	.article-page :global(h4 + p),
	.article-page :global(h5 + p),
	.article-page :global(h6 + p) {
		margin-top: 0;
	}

	.article-page :global(ul) {
		margin: 0 0 20px;
		padding-left: 1.2rem;
		color: var(--color-muted);
	}

	.article-page :global(li + li) {
		margin-top: var(--space-2);
	}

	.article-page :global(code) {
		font-family: var(--font-family-mono);
	}
	.article-page :global(h2.stats-section) {
		font-size: var(--font-size-xl);
		line-height: var(--line-height-snug);
		margin: var(--space-6) 0 var(--space-3);
	}
</style>
