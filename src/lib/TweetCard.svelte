<script lang="ts">
	import type { TopTweet } from './twitterArchive';
	let { tweets }: { tweets: TopTweet[] } = $props();
	const formatDate = new Intl.DateTimeFormat('en-US', {
		month: 'short',
		day: 'numeric',
		year: 'numeric',
		timeZone: 'America/New_York'
	});
	let failed = $state<Record<string, boolean>>({});
</script>

<section class="top-tweets" aria-labelledby="top-tweets-heading">
	<h3 id="top-tweets-heading">Most liked tweets</h3>
	<ol role="list">
		{#each tweets as tweet, i (tweet.id)}
			{@const media = tweet.media.filter((url) => !failed[url])}
			<li>
				<a
					href="https://x.com/palewire/status/{tweet.id}"
					target="_blank"
					rel="noopener noreferrer"
				>
					<div class="rank">
						<b>#{i + 1}</b><strong>{tweet.likeCount.toLocaleString('en-US')} likes</strong>
					</div>
					<div class="body">
						<div class="meta">
							<time datetime={tweet.createdAt}>{formatDate.format(new Date(tweet.createdAt))}</time
							>{#if tweet.isReply}
								· Reply{/if} <span aria-hidden="true">↗</span>
						</div>
						<p class="text">{tweet.text}</p>
					</div>
					{#if media.length}
						<div class="media" class:multiple={media.length > 1}>
							{#each media as url}
								<img src={url} alt="" loading="lazy" onerror={() => (failed[url] = true)} />
							{/each}
						</div>
					{/if}
				</a>
			</li>
		{/each}
	</ol>
</section>

<style>
	.top-tweets {
		container-type: inline-size;
		margin-bottom: var(--space-8);
	}
	h3 {
		font-size: var(--font-size-xl);
		line-height: var(--line-height-snug);
		margin: 0 0 var(--space-3);
	}
	ol {
		list-style: none;
		margin: 0;
		padding: 0;
		border-top: 2px solid var(--color-text);
	}
	.top-tweets li {
		margin: 0;
		border-bottom: 1px solid var(--color-line);
	}
	a {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-2);
		padding: var(--space-4) 0;
		text-decoration: none;
		color: var(--color-text);
		align-items: start;
	}
	a:focus-visible {
		outline: 2px solid var(--color-accent);
		outline-offset: 3px;
	}
	.rank,
	.meta {
		display: flex;
		align-items: baseline;
		gap: var(--space-2);
		font-size: var(--font-size-xs);
		font-variant-numeric: tabular-nums;
	}
	.rank {
		color: var(--color-accent);
	}
	b {
		font-size: var(--font-size-xl);
		line-height: 1;
		font-weight: var(--font-weight-bold);
	}
	.meta {
		color: var(--color-muted);
		margin-bottom: var(--space-1);
	}
	a:is(:hover, :focus-visible) .meta {
		color: var(--color-accent);
		text-decoration: underline;
	}
	.body {
		max-width: 62ch;
		min-width: 0;
	}
	.top-tweets .body p.text {
		margin: 0;
		font-size: var(--font-size-base);
		line-height: var(--line-height-body);
		color: var(--color-text);
		white-space: pre-line;
		overflow-wrap: anywhere;
	}
	.media {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-1);
		width: 100%;
		max-width: 420px;
	}
	.multiple {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}
	.top-tweets .media img {
		width: 100%;
		aspect-ratio: 16/10;
		object-fit: contain;
		background: color-mix(in srgb, var(--color-line) 32%, transparent);
	}
	.multiple img:last-child:nth-child(odd) {
		grid-column: 1/-1;
		max-width: 50%;
		justify-self: center;
	}
	@container (min-width:480px) {
		a {
			grid-template-columns: 100px minmax(0, 1fr);
			gap: var(--space-3);
		}
		.rank {
			flex-direction: column;
		}
		.media {
			grid-column: 2;
		}
	}
	@container (min-width:740px) {
		a {
			grid-template-columns: 108px minmax(0, 1fr) 28%;
			gap: var(--space-5);
			padding: var(--space-5) 0;
		}
		.media {
			grid-column: 3;
		}
		.body:last-child {
			grid-column: 2/-1;
		}
	}
</style>
