<script lang="ts">
	import { onDestroy, onMount } from 'svelte';

	type Props = {
		src: string;
		caption: string;
		preset?: string;
		width?: number;
		height?: number;
	};

	import { Studio } from './milkdrop';
	let studio: Studio | undefined;
	let disposed = false;
	let failed = $state(false);
	let { src, caption, preset = 'random', width = 1280, height = 720 }: Props = $props();

	let canvasEl: HTMLCanvasElement;
	let audioEl: HTMLAudioElement;
	let removeGestureListeners: (() => void) | undefined;

	// Strict browsers leave an AudioContext suspended until the visitor interacts,
	// and they may block even muted autoplay. Resume + play on the first user
	// gesture so the audio (and audio reactivity) come up; the visuals themselves
	// animate without it.
	function armGestureResume() {
		const events = ['pointerdown', 'keydown', 'touchstart'];
		const handler = () => {
			studio?.context.resume().catch(() => {});
			audioEl?.play().catch(() => {});
		};
		for (const event of events) {
			document.addEventListener(event, handler, { passive: true });
		}
		removeGestureListeners = () => {
			for (const event of events) document.removeEventListener(event, handler);
			removeGestureListeners = undefined;
		};
	}

	async function start() {
		try {
			studio = new Studio(audioEl, canvasEl);
			await studio.prepare(width, height, preset);
			if (disposed) return;
		} catch (error) {
			failed = true;
			console.error(error);
			return;
		}

		// butterchurn animates off performance.now(), so start the loop immediately
		// and never block it on audio. Otherwise a strict autoplay policy (where
		// resume()/play() stays pending until a gesture) would leave a black box.
		studio.animate(() => {
			failed = true;
		});

		// Best-effort, non-blocking: muted playback is allowed in most browsers and
		// keeps the loop in sync with the clip; failures are fine because the
		// gesture listener below recovers and the visuals run regardless.
		audioEl.muted = true;
		studio?.context.resume().catch(() => {});
		audioEl.play().catch(() => {});
		armGestureResume();
	}

	onMount(() => {
		void start();
	});

	onDestroy(() => {
		disposed = true;
		studio?.close();
		removeGestureListeners?.();
	});
</script>

<figure class="milkdrop">
	<div class="stage" style={`aspect-ratio: ${width} / ${height};`}>
		<canvas bind:this={canvasEl} {width} {height} aria-label="Live MilkDrop visualization"></canvas>
	</div>
	<audio bind:this={audioEl} {src} loop muted preload="auto" crossorigin="anonymous"></audio>
	<figcaption>
		{#if failed}Visualization unavailable.
		{/if}{caption}
	</figcaption>
</figure>

<style>
	.milkdrop {
		margin: var(--space-6) 0;
	}

	.stage {
		position: relative;
		width: 100%;
		border-radius: var(--radius-card);
		overflow: hidden;
		box-shadow: var(--shadow-panel);
		background: #05060a;
	}

	canvas {
		display: block;
		width: 100%;
		height: 100%;
	}

	figcaption {
		margin-top: var(--space-2);
		color: var(--color-muted);
		font-size: var(--font-size-xs);
	}
</style>
