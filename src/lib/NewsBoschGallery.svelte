<script module lang="ts">
	declare const __BOSCH_PREVIEWS__: string[];
	const previews = new Set(__BOSCH_PREVIEWS__);
</script>

<script lang="ts">
	import type { NewsBoschEntry } from '$lib/newsBosch';
	import { entryHref } from '$lib/newsBosch';

	let { entries }: { entries: NewsBoschEntry[] } = $props();
</script>

<div class="gallery">
	{#each entries as entry, index}
		{@const file = `${entry.date}.webp`}
		<article>
			<a class="image-link" href={entryHref(entry)}>
				<img
					src={previews.has(file) ? `/images/news-bosch/previews/${file}` : entry.image}
					alt={entry.alt}
					loading={index === 0 ? 'eager' : 'lazy'}
					fetchpriority={index === 0 ? 'high' : 'auto'}
				/>
			</a>
			<p class="date">
				<a href={entryHref(entry)}><time datetime={entry.date}>{entry.displayDate}</time></a>
			</p>
		</article>
	{/each}
</div>

<style>
	.gallery {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--space-7) var(--space-5);
	}

	article {
		min-width: 0;
	}

	.image-link {
		display: block;
		text-decoration: none;
	}

	img {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 3 / 2;
		border-radius: var(--radius-card);
		box-shadow: var(--shadow-panel);
		object-fit: cover;
		transition:
			opacity 0.15s ease,
			transform 0.15s ease;
	}

	.image-link:hover img {
		opacity: 0.88;
		transform: translateY(-2px);
	}

	.date {
		margin: var(--space-3) 0 0;
		color: var(--color-accent-secondary);
		font-size: var(--font-size-xs);
		font-weight: var(--font-weight-bold);
		text-transform: uppercase;
		letter-spacing: 0.08em;
	}

	.date a {
		text-decoration-color: transparent;
	}

	.date a:hover {
		text-decoration-color: currentColor;
	}

	@media (max-width: 760px) {
		.gallery {
			grid-template-columns: 1fr;
		}
	}
</style>
