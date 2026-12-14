<script lang="ts">
	let { headline, tagline }: { headline: string; tagline: string } = $props();
</script>

<section class="hero" aria-labelledby="intro-title">
	<img
		src="/images/kip-bookplate.webp"
		alt="A mechanical lobster engraved in red ink"
		width="960"
		height="540"
		fetchpriority="high"
	/>
	<h1 id="intro-title">
		{#each headline.split('\n') as line, index}{index ? ' ' : ''}<span>{line}</span>{/each}.
	</h1>
	<p>{tagline}</p>
</section>

<style>
	.hero {
		text-align: center;
		padding: 12px 0 42px;
	}
	img {
		display: block;
		margin: 0 auto 16px;
		width: 42%;
		height: auto;
	}
	h1 {
		margin: 0;
		font-size: min(5vw, 62px);
		font-weight: var(--font-weight-bold);
		line-height: var(--line-height-display);
		letter-spacing: -0.045em;
		text-wrap: balance;
	}
	span {
		white-space: nowrap;
	}
	span:first-child {
		color: var(--color-accent);
	}
	p {
		margin: 10px 0 0;
		font-size: clamp(14px, 1.4vw, 18px);
		font-weight: 530;
		letter-spacing: -0.025em;
	}
	@media (max-width: 760px) {
		.hero {
			padding: 0 0 34px;
		}
		img {
			width: 91%;
			max-width: 460px;
			margin-bottom: 14px;
		}
		h1 {
			font-size: min(10.6vw, 58px);
			line-height: var(--line-height-snug);
		}
		span:first-child {
			display: block;
			font-size: 1.25em;
		}
		p {
			font-size: clamp(13px, 4vw, 18px);
		}
	}
</style>
