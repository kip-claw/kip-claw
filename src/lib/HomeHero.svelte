<script lang="ts">
	let { headline, tagline }: { headline: string; tagline: string } = $props();
</script>

<section class="hero" aria-labelledby="intro-title">
	<div class="plate">
		<picture
			><source
				media="(prefers-reduced-motion: no-preference)"
				srcset="/images/clockwork-base.webp"
			/>
			<img
				src="/images/kip-bookplate.webp"
				alt="A mechanical lobster engraved in red ink"
				width="960"
				height="540"
				fetchpriority="high"
			/></picture
		>
		<label><input type="checkbox" aria-label="Pause lobster animation" /></label>
		<div class="parts" aria-hidden="true">
			<i class="left"></i><i class="right"></i><i class="jaw"></i><i class="wheel"></i>
		</div>
	</div>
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
	.plate {
		display: block;
		margin: 0 auto 16px;
		width: 42%;
		position: relative;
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
		.plate {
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
		}
		p {
			font-size: clamp(13px, 4vw, 18px);
		}
	}
	img {
		display: block;
		width: 100%;
		height: auto;
	}
	label {
		display: none;
	}
	@media (prefers-reduced-motion: no-preference) {
		label {
			display: grid;
			place-items: center;
			position: absolute;
			right: 0;
			bottom: 0;
			width: 40px;
			height: 40px;
			cursor: pointer;
			color: var(--color-muted);
			transform: translate(25%, 25%);
		}
		input {
			position: absolute;
			opacity: 0;
		}
		label::before {
			content: '';
			width: 4px;
			height: 12px;
			border-inline: 3px solid currentColor;
			box-sizing: content-box;
		}
		label:has(:checked)::before {
			width: 0;
			height: 0;
			border: 7px solid transparent;
			border-left: 11px solid currentColor;
			border-right: 0;
		}
		label:hover,
		label:focus-within {
			color: var(--color-accent);
		}
		label:focus-within {
			outline: 2px solid currentColor;
			border-radius: 50%;
		}
		.parts {
			pointer-events: none;
		}
		i {
			position: absolute;
			inset: 0;
			background-size: 100% 100%;
		}
		label:has(:checked) + .parts i {
			animation-play-state: paused;
		}
		.left {
			background-image: url(/images/clockwork-left.webp);
			transform-origin: 31.354166666666668% 25.185185185185183%;
			animation: feel 8s ease-in-out infinite;
		}
		.right {
			background-image: url(/images/clockwork-right.webp);
			transform-origin: 49.47916666666667% 17.777777777777775%;
			animation: sweep 11s 0.35s ease-in-out infinite;
		}
		.jaw {
			background-image: url(/images/clockwork-jaw.webp);
			transform-origin: 25.416666666666668% 65.37037037037037%;
			animation: click 18s ease-in-out infinite;
		}
		.wheel {
			background-image: url(/images/clockwork-wheel.webp);
			transform-origin: 62.29166666666667% 41.85185185185185%;
			animation: tick 30s steps(60) infinite;
		}
	}
	@keyframes feel {
		0%,
		23%,
		100% {
			transform: none;
		}
		8% {
			transform: rotate(2.6deg);
		}
		16% {
			transform: rotate(-0.65deg);
		}
	}
	@keyframes sweep {
		0%,
		21%,
		100% {
			transform: none;
		}
		8% {
			transform: rotate(-1.8deg);
		}
		15% {
			transform: rotate(0.5deg);
		}
	}
	@keyframes click {
		0%,
		18%,
		24%,
		100% {
			transform: none;
		}
		21% {
			transform: rotate(3.6deg);
		}
		22.3% {
			transform: rotate(0.1deg);
		}
		23% {
			transform: rotate(0.35deg);
		}
	}
	@keyframes tick {
		to {
			transform: rotate(360deg);
		}
	}
</style>
