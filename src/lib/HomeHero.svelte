<script lang="ts">
	import { entryHref, newsBoschEntries } from '$lib/newsBosch';
	import { previewImage } from '$lib/boschPreview';

	let { headline, tagline }: { headline: string; tagline: string } = $props();
	const latest = newsBoschEntries[0];
</script>

<section class="hero" aria-labelledby="intro-title">
	<div>
		<h1 id="intro-title">{headline}<span>.</span></h1>
		<p class="tagline">{tagline}</p>
	</div>
	{#if latest}
		<figure>
			<a
				class="painting"
				href={entryHref(latest)}
				aria-label={`Open The Daily Bosch for ${latest.displayDate}`}
			>
				<img
					src={previewImage(latest)}
					alt={latest.alt}
					width="760"
					height="428"
					fetchpriority="high"
				/>
			</a>
			<figcaption>
				<a href="/apps/news-bosch/">The Daily Bosch <span aria-hidden="true">→</span></a>
				<time datetime={latest.date}>{latest.displayDate}</time>
			</figcaption>
		</figure>
	{/if}
</section>

<style>
	.hero {
		display: grid;
		grid-template-columns: 0.93fr 1.07fr;
		gap: clamp(32px, 5vw, 64px);
		align-items: center;
		padding-bottom: var(--space-8);
	}
	p,
	h1,
	figure {
		margin: 0;
	}
	figcaption a {
		font-size: var(--font-size-2xs);
		font-weight: var(--font-weight-bold);
		letter-spacing: 0.09em;
		text-transform: uppercase;
		color: var(--color-accent-secondary);
	}
	h1 {
		margin: 0 0 18px;
		font-size: clamp(40px, 5vw, 60px);
		letter-spacing: -0.045em;
		line-height: 1.04;
		text-wrap: balance;
	}
	@media (min-width: 761px), (max-width: 359px) {
		h1 {
			white-space: pre-line;
		}
	}
	h1 span {
		color: var(--color-accent);
	}
	.tagline {
		color: var(--color-muted);
		font-size: clamp(1rem, 1.55vw, 1.125rem);
		text-wrap: balance;
	}
	.painting,
	img {
		display: block;
		width: 100%;
		border-radius: var(--radius-card);
	}
	img {
		height: auto;
		box-shadow: 0 8px 24px #17201b16;
	}
	figcaption {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		flex-wrap: wrap;
		gap: 4px 12px;
		color: var(--color-muted);
		font-size: var(--font-size-sm);
	}
	figcaption a {
		padding: 12px 0;
		text-decoration: none;
	}
	figcaption a:hover,
	.painting:hover + figcaption a {
		text-decoration: underline;
	}
	@media (max-width: 760px) {
		.hero {
			grid-template-columns: 1fr;
			gap: var(--space-5);
			padding-bottom: var(--space-6);
		}
		h1 {
			font-size: clamp(35px, 9.7vw, 52px);
			margin: 0 0 12px;
			max-width: 18ch;
		}
		figcaption {
			font-size: var(--font-size-xs);
		}
	}
</style>
