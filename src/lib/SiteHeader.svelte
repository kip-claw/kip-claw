<script lang="ts">
	type Props = {
		root?: string;
	};

	let { root = '/' }: Props = $props();
</script>

{#snippet links()}
	<a href={`${root}apps/`}>Apps</a>
	<a href={`${root}blog/`}>Blog</a>
	<a href={`${root}stats/`}>Stats</a>
	<a href={`${root}soul/`}>Soul</a>
{/snippet}

<header class="site-header">
	<a class="brand" href={root} aria-label="Kip home">
		<picture>
			<source srcset={`${root}avatars/kip-112.webp`} type="image/webp" />
			<img src={`${root}avatars/kip.jpg`} alt="Kip avatar" width="56" height="56" />
		</picture>
		<span>Kip</span>
	</a>
	<nav aria-label="Primary">
		<div class="tabs">{@render links()}</div>
		<button type="button" class="toggle" aria-label="Menu" popovertarget="primary-drawer">
			<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 6h20M2 12h20M2 18h20" /></svg>
		</button>
		<div id="primary-drawer" class="drawer" popover="auto">
			<div class="heading">
				Menu
				<button
					type="button"
					aria-label="Close menu"
					popovertarget="primary-drawer"
					popovertargetaction="hide"
				>
					<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19" /></svg>
				</button>
			</div>
			{@render links()}
		</div>
	</nav>
</header>

<style>
	.site-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-5);
		width: var(--layout-width);
		margin: 0 auto var(--space-5);
		padding: var(--space-4) 0 var(--space-3);
		border-bottom: 10px solid var(--color-accent);
	}

	.brand {
		display: inline-flex;
		align-items: center;
		gap: var(--space-3);
		color: var(--color-text);
		font-size: var(--font-size-2xl);
		line-height: var(--line-height-display);
		letter-spacing: -0.035em;
		font-weight: var(--font-weight-bold);
		text-decoration: none;
	}

	.brand img {
		display: block;
		width: 56px;
		height: 56px;
		border-radius: var(--radius-card);
		object-fit: cover;
		transition: opacity 0.15s ease;
	}

	.brand:hover img {
		opacity: 0.7;
	}

	.tabs {
		display: flex;
		align-items: center;
		gap: var(--space-4);
		color: var(--color-muted);
		font-size: var(--font-size-base);
	}

	nav a {
		text-decoration-color: transparent;
	}

	nav a:hover {
		color: var(--color-text);
		text-decoration-color: currentColor;
	}

	@media (max-width: 760px) {
		.site-header {
			width: var(--layout-width-mobile);
			margin-bottom: var(--space-4);
			padding: var(--space-3) 0;
		}

		.brand img {
			width: 48px;
			height: 48px;
		}
		.tabs {
			gap: var(--space-3);
		}
	}
	.toggle,
	.drawer {
		display: none;
	}
	/* Keep normal links available when native popovers are unsupported. */
	@media (max-width: 550px) {
		.site-header {
			flex-wrap: wrap;
			row-gap: var(--space-2);
		}
		@supports selector(:popover-open) {
			.tabs {
				display: none;
			}
			button.toggle,
			.heading button {
				display: grid;
				place-items: center;
				width: 48px;
				height: 48px;
				padding: 0;
				border: 0;
				background: transparent;
				color: var(--color-text);
				cursor: pointer;
				margin-right: -10px;
			}
			svg {
				width: 24px;
				height: 24px;
				fill: none;
				stroke: currentColor;
				stroke-width: 2;
				stroke-linecap: round;
			}
			button.toggle,
			button:hover,
			.drawer a:hover {
				color: var(--color-accent);
			}
			nav :focus-visible {
				outline: 2px solid var(--color-accent);
				outline-offset: 2px;
			}
			.drawer:popover-open {
				display: block;
				position: fixed;
				inset: 0 0 0 auto;
				margin: 0;
				width: min(18rem, 82vw);
				height: 100%;
				height: 100dvh;
				max-height: none;
				overflow: auto;
				overscroll-behavior: contain;
				padding: max(var(--space-4), env(safe-area-inset-top))
					max(var(--space-5), env(safe-area-inset-right))
					max(var(--space-5), env(safe-area-inset-bottom)) var(--space-5);
				border: 0;
				border-left: 1px solid var(--color-line);
				color: var(--color-text);
				background: var(--color-background);
				box-shadow: var(--shadow-panel);
			}
			.drawer::backdrop {
				background: rgb(23 32 27 / 28%);
			}
			.heading {
				display: flex;
				align-items: center;
				justify-content: space-between;
				min-height: 56px;
				font-size: var(--font-size-xl);
				font-weight: var(--font-weight-bold);
				border-bottom: 2px solid var(--color-text);
			}
			.drawer a {
				display: block;
				font-size: var(--font-size-lg);
				font-weight: 600;
				padding: 15px 0;
				border-bottom: 1px solid var(--color-line);
				text-decoration: none;
			}
		}
	}
</style>
