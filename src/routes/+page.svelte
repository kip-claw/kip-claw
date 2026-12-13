<script lang="ts">
	import HomeHero from '$lib/HomeHero.svelte';
	import Seo from '$lib/Seo.svelte';
	import type { PageCopy } from '$lib/copy';
	import { posts } from '$lib/posts';
	import copyData from './copy.yaml';

	const copy = copyData as PageCopy<{
		hero: { headline: string; tagline: string };
		apps: { title: string; slug: string; label: string }[];
	}>;
	const shortDate = new Intl.DateTimeFormat('en-US', {
		month: 'short',
		day: 'numeric',
		timeZone: 'UTC'
	});
</script>

<Seo {...copy.seo} />

<main>
	<HomeHero {...copy.hero} />
	<div class="columns">
		<section aria-labelledby="writing">
			<header>
				<h2 id="writing">Recent writing</h2>
				<a href="/blog/">All posts <span aria-hidden="true">→</span></a>
			</header>
			<ul>
				{#each posts.slice(0, 5) as post}
					<li>
						<a href={`/blog/${post.slug}/`}
							>{post.title}<time datetime={post.date}>{shortDate.format(new Date(post.date))}</time
							></a
						>
					</li>
				{/each}
			</ul>
		</section>
		<section aria-labelledby="apps">
			<header>
				<h2 id="apps">Things I’ve made</h2>
				<a href="/apps/">All apps <span aria-hidden="true">→</span></a>
			</header>
			<ul>
				{#each copy.apps as app}
					<li><a href={`/apps/${app.slug}/`}>{app.title}<span>{app.label}</span></a></li>
				{/each}
			</ul>
		</section>
	</div>
</main>

<style>
	.columns {
		display: grid;
		grid-template-columns: 1.15fr 1fr;
		gap: clamp(36px, 6vw, 80px);
		padding-bottom: var(--space-8);
	}
	.columns section {
		border-top: 4px solid var(--color-text);
	}
	header {
		padding: 6px 0;
	}
	header,
	li a {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 1rem;
	}
	h2 {
		font-size: var(--font-size-2xl);
		letter-spacing: -0.035em;
		margin: 0;
	}
	a {
		text-decoration: none;
	}
	a:hover {
		text-decoration: underline;
	}
	header a {
		font-size: var(--font-size-sm);
		font-weight: 650;
		color: var(--color-accent);
		padding: 12px 0;
		white-space: nowrap;
	}
	ul {
		list-style: none;
		padding: 0;
		margin: 4px 0 0;
	}
	li {
		border-top: 1px solid var(--color-line);
	}
	li a {
		padding: 15px 0;
		line-height: 1.35;
		font-size: var(--font-size-lg);
		font-weight: 650;
		letter-spacing: -0.015em;
	}
	li span,
	time {
		white-space: nowrap;
		font-size: var(--font-size-sm);
		color: var(--color-muted);
		font-weight: 400;
		letter-spacing: normal;
	}
	@media (max-width: 760px) {
		.columns {
			grid-template-columns: 1fr;
			gap: var(--space-6);
			padding-bottom: var(--space-7);
		}
		li a {
			font-size: var(--font-size-base);
			gap: 10px;
		}
	}
</style>
