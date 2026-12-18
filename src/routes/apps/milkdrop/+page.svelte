<script lang="ts">
	import { onDestroy, onMount } from 'svelte';
	import ArticlePage from '$lib/ArticlePage.svelte';
	import PageHeader from '$lib/PageHeader.svelte';
	import Seo from '$lib/Seo.svelte';
	import type { PageCopy } from '$lib/copy';
	import copyData from './copy.yaml';

	type Profile = {
		key: string;
		label: string;
		width: number;
		height: number;
	};

	import {
		Studio,
		linkedAudio,
		getPresetCollection,
		outputFile,
		recordingType,
		record
	} from '$lib/milkdrop';
	const copy = copyData as PageCopy;

	const profiles: Profile[] = [
		{ key: 'square', label: 'Square 1:1', width: 1080, height: 1080 },
		{ key: 'vertical', label: 'Vertical 9:16', width: 1080, height: 1920 },
		{ key: 'landscape', label: 'Landscape 16:9', width: 1920, height: 1080 }
	];

	let canvasEl: HTMLCanvasElement;
	let audioEl: HTMLAudioElement;
	let studio: Studio | undefined;
	let source = $state('File'),
		link = $state(''),
		title = $state(''),
		message = $state(''),
		problem = $state('');
	let preset = $state('random'),
		names = $state<string[]>([]),
		profileKey = $state('square');
	let start = $state(0),
		duration = $state(30),
		fps = $state(30),
		output = $state('milkdrop-social');
	let busy = $state(false),
		ready = $state(false),
		mime = $state(''),
		canMic = $state(false);
	let result = $state(''),
		filename = $state(''),
		show = $state(false);
	let local = '',
		mic: MediaStream | undefined,
		controller: AbortController | undefined;
	let loadingTimer: number | undefined;
	const profile = $derived(profiles.find((p) => p.key === profileKey)!);
	const live = $derived(source === 'Mic');
	onMount(() => {
		if (window.AudioContext && window.WebGL2RenderingContext) mime = recordingType();
		canMic = !!navigator.mediaDevices?.getUserMedia;
		void getPresetCollection()
			.then((p) => (names = Object.keys(p).sort((a, b) => a.localeCompare(b))))
			.catch(() => (problem = 'Presets could not load. Refresh to try again.'));
	});
	let pending: AbortController | undefined;
	function clear() {
		pending?.abort();
		clearTimeout(loadingTimer);
		audioEl.pause();
		audioEl.removeAttribute('src');
		audioEl.load();
		if (local) URL.revokeObjectURL(local);
		local = '';
		ready = show = false;
		title = problem = message = '';
		start = 0;
		if (result) URL.revokeObjectURL(result);
		result = '';
	}
	async function load(item: File | string) {
		clear();
		pending = new AbortController();
		const { signal } = pending;
		message = 'Loading audio…';
		loadingTimer = window.setTimeout(() => {
			clear();
			problem = 'Audio timed out. Try another file or link.';
		}, 30000);
		try {
			const file = typeof item === 'string' ? await linkedAudio(item, signal) : item;
			if (signal.aborted) return;
			if (!file.size || file.type.startsWith('text/'))
				throw new Error('Choose a nonempty audio or video file.');
			title = typeof item === 'string' ? new URL(item).hostname : item.name;
			audioEl.src = local = URL.createObjectURL(file);
		} catch (e) {
			if (signal.aborted) return;
			clear();
			problem =
				e instanceof TypeError
					? 'Could not fetch audio. Check the URL and the host’s cross-origin (CORS) policy.'
					: (e as Error).message;
		}
	}
	function release() {
		mic?.getTracks().forEach((t) => t.stop());
		mic = undefined;
	}
	function cancel() {
		controller?.abort();
		release();
	}
	onDestroy(() => {
		cancel();
		if (audioEl) clear();
		studio?.close();
	});
	async function run() {
		if (busy) return;
		if (!live && (!ready || !Number.isFinite(audioEl.duration) || start >= audioEl.duration)) {
			problem = 'Choose a start before the end of the track.';
			return;
		}
		busy = true;
		problem = '';
		message = 'Preparing…';
		audioEl.pause();
		controller = new AbortController();
		const signal = controller.signal;
		try {
			studio ??= new Studio(audioEl, canvasEl);
			const resumed = studio.context.resume();
			if (live) {
				message = 'Waiting for microphone permission…';
				const request = navigator.mediaDevices.getUserMedia({ audio: true });
				void request.then(
					(stream) => {
						if (signal.aborted) stream.getTracks().forEach((t) => t.stop());
					},
					() => {}
				);
				mic = await Promise.race([
					request,
					new Promise<never>((_, reject) =>
						signal.addEventListener('abort', () => reject(signal.reason), { once: true })
					)
				]);
			}
			await resumed;
			signal.throwIfAborted();
			await studio.prepare(profile.width, profile.height, preset);
			signal.throwIfAborted();
			if (!live) audioEl.currentTime = start;
			message = 'Preparing video…';
			show = true;
			const blob = await record(studio, audioEl, mic, duration, fps, mime, signal, () => {
				message = live ? 'Recording microphone…' : 'Recording…';
			});
			signal.throwIfAborted();
			if (result) URL.revokeObjectURL(result);
			result = URL.createObjectURL(blob);
			filename = outputFile(output, blob.type);
			message = 'Recording complete.';
			const a = document.createElement('a');
			a.href = result;
			a.download = filename;
			a.click();
		} catch (e) {
			show = false;
			message = signal.aborted ? 'Recording canceled.' : '';
			if (!signal.aborted)
				problem =
					e instanceof DOMException && e.name === 'NotAllowedError'
						? 'Microphone access denied. Allow access or choose another source.'
						: (e as Error).message;
		} finally {
			release();
			busy = false;
		}
	}
</script>

<Seo {...copy.seo} />
<ArticlePage wide>
	<PageHeader {...copy.header!} />
	<section aria-label="MilkDrop recorder">
		<div class="stage">
			<div class="screen">
				<canvas
					bind:this={canvasEl}
					width={profile.width}
					height={profile.height}
					aria-label="MilkDrop visualization"
					class:hidden={!show}
				></canvas>
				{#if !show}
					<svg viewBox="0 0 440 180" aria-hidden="true">
						{#each Array(31) as _, i}
							<path
								d={`M0 90 C100 90 110 ${-130 + i * 10} 220 ${65 + i * 2} S340 90 440 90`}
								stroke={i < 16 ? '#f68c76' : '#90d5b4'}
								fill="none"
								opacity=".72"
							/>
						{/each}
					</svg>
				{/if}
			</div>
			<div class="meter">
				<span
					>{busy
						? message.startsWith('Recording')
							? '● REC'
							: 'PREPARING'
						: show
							? 'LAST TAKE'
							: 'MILKDROP'}</span
				>{profile.width} × {profile.height}
			</div>
			<audio
				bind:this={audioEl}
				crossorigin="anonymous"
				controls={!busy && ready && !live}
				onloadedmetadata={() => {
					if (!audioEl.hasAttribute('src')) return;
					clearTimeout(loadingTimer);
					message = '';
					ready = Number.isFinite(audioEl.duration) && audioEl.duration > 0;
					if (!ready) problem = 'Choose a track with a fixed duration.';
				}}
				onerror={() => {
					if (audioEl.hasAttribute('src')) {
						clear();
						problem =
							source === 'Link'
								? 'Use a direct audio link. The host must allow cross-origin playback (CORS).'
								: 'This browser could not play the file.';
					}
				}}
			></audio>
		</div>
		<form
			onsubmit={(e) => {
				e.preventDefault();
				void run();
			}}
		>
			<fieldset disabled={busy}>
				<legend>Audio source</legend>
				<div class="choices">
					{#each ['File', 'Link', 'Mic'] as mode}
						<button
							type="button"
							aria-pressed={source === mode}
							onclick={() => {
								if (source !== mode) {
									clear();
									source = mode;
								}
							}}>{mode}</button
						>
					{/each}
				</div>
				{#if live}
					<small
						>{canMic
							? 'Mic access starts when you record and stops with the clip. No speaker playback.'
							: 'Microphone unavailable. Use HTTPS and a supported browser.'}</small
					>
				{:else if source === 'File'}
					<label
						class="drop"
						ondragover={(e) => e.preventDefault()}
						ondrop={(e) => {
							e.preventDefault();
							if (!busy && e.dataTransfer?.files[0]) load(e.dataTransfer.files[0]);
						}}
					>
						<input
							type="file"
							accept="audio/*,video/*"
							onchange={(e) => {
								const f = e.currentTarget.files?.[0];
								if (f) load(f);
								e.currentTarget.value = '';
							}}
						/>
						{title || 'Drop a file or browse'}</label
					>
				{:else}
					<div class="url">
						<input
							type="url"
							aria-label="Direct HTTPS audio link"
							placeholder="https://…/track.mp3"
							bind:value={link}
							oninput={() => clear()}
							onkeydown={(e) => {
								if (e.key === 'Enter') {
									e.preventDefault();
									load(link);
								}
							}}
						/><button type="button" onclick={() => load(link)}>Load</button>
					</div>
					<small>Direct audio up to 100 MB. The host must allow cross-origin access.</small>
				{/if}
				<label
					>Preset<select bind:value={preset}
						><option value="random">Random</option>{#each names as name}<option>{name}</option
							>{/each}</select
					></label
				>
				<div>Frame</div>
				<div class="choices">
					{#each profiles as p}
						<button
							type="button"
							aria-pressed={profileKey === p.key}
							onclick={() => {
								profileKey = p.key;
								show = false;
							}}>{p.label}</button
						>
					{/each}
				</div>
				<div class="numbers">
					<label
						>Length (s)<input
							type="number"
							min="5"
							max="180"
							required
							bind:value={duration}
						/></label
					>
					{#if !live}<label
							>Start (s)<input type="number" min="0" required bind:value={start} /></label
						>{/if}
				</div>
				<details>
					<summary>Export settings</summary><label
						>FPS<input type="number" min="15" max="60" required bind:value={fps} /></label
					>
					<label>Output name<input bind:value={output} /></label>
				</details>
			</fieldset>
			{#if busy}<button type="button" onclick={cancel}>Cancel</button>
			{:else}<button class="record" disabled={!mime || !names.length || !(live ? canMic : ready)}
					>Record video</button
				>{/if}
			<div role="status" class:error={!!problem}>
				{!mime
					? 'Recording requires Web Audio, WebGL 2, canvas capture and MediaRecorder.'
					: problem || message}
			</div>
			{#if result}<a href={result} download={filename}>Download {filename}</a>{/if}
		</form>
	</section>
	<small
		>Files and recordings stay in your browser. Links load directly from the audio host. Use audio
		you have permission to share.</small
	>
</ArticlePage>

<style>
	summary {
		cursor: pointer;
		color: var(--color-accent-secondary);
		padding: 6px 0;
	}
	details label {
		margin-top: 8px;
	}
	form .numbers {
		grid-template-columns: repeat(auto-fit, minmax(110px, 1fr));
	}
	.screen {
		grid-template: minmax(0, 1fr) / minmax(0, 1fr);
	}

	section {
		display: grid;
		grid-template-columns: minmax(0, 1.45fr) minmax(340px, 1fr);
		gap: clamp(20px, 4vw, 54px);
		align-items: start;
		margin: 24px 0;
	}
	.stage {
		background: #101d19;
		color: #f7f5ef;
		padding: 16px;
		border-radius: 12px;
		overflow: hidden;
	}
	.screen {
		aspect-ratio: 1;
		display: grid;
		place-items: center;
		background: radial-gradient(ellipse, #203d33, #07120f 72%);
		overflow: hidden;
	}
	canvas,
	svg {
		width: 100%;
		height: 100%;
		object-fit: contain;
		min-width: 0;
		min-height: 0;
	}
	.hidden {
		display: none;
	}
	.meter {
		display: flex;
		justify-content: space-between;
		font: 12px var(--font-family-mono);
		margin-top: 14px;
		letter-spacing: 0.06em;
	}
	.meter span {
		color: #ff9984;
	}
	audio[controls] {
		width: 100%;
		margin-top: 15px;
		display: block;
	}
	form,
	fieldset,
	label {
		display: grid;
		min-width: 0;
		gap: 8px;
		font: 600 14px var(--font-family-sans);
		overflow-wrap: anywhere;
	}
	fieldset {
		border: none;
		padding: 0;
		margin: 0;
		gap: 13px;
		grid-template-columns: minmax(0, 1fr);
	}
	legend {
		padding: 0;
		margin-bottom: 8px;
	}
	input,
	button,
	select,
	.drop {
		font: inherit;
		width: 100%;
		min-width: 0;
		box-sizing: border-box;
		border: 1px solid #918f85;
		color: inherit;
		border-radius: 6px;
		background: transparent;
		padding: 10px 8px;
		min-height: 44px;
	}
	input,
	select {
		font-weight: 400;
		background: #fffdf8;
		font-size: 16px;
	}
	button,
	.drop {
		text-align: center;
		cursor: pointer;
	}
	button[aria-pressed='true'] {
		color: white;
		background: var(--color-text);
		border-color: var(--color-text);
	}
	.choices,
	.numbers,
	.url {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 6px;
	}
	.choices button {
		font-size: 13px;
		padding: 6px 2px;
	}
	.url {
		grid-template-columns: 1fr auto;
	}
	.drop {
		position: relative;
		border: dashed 1px var(--color-accent-secondary);
		color: var(--color-accent-secondary);
		padding: 18px;
	}
	.drop input {
		position: absolute;
		inset: 0;
		opacity: 0;
		height: 100%;
		cursor: pointer;
	}
	.drop:focus-within,
	button:hover:not(:disabled) {
		outline: 2px solid var(--color-accent-secondary);
		outline-offset: 2px;
	}
	.record {
		background: var(--color-accent);
		color: white;
		border: none;
		margin-top: 8px;
		font-size: 16px;
	}
	button:disabled {
		opacity: 0.6;
		cursor: default;
	}
	small,
	[role='status'] {
		font: 400 14px/1.45 var(--font-family-sans);
		color: var(--color-muted);
	}
	.error {
		color: var(--color-accent);
	}
	@media (max-width: 800px) {
		section {
			grid-template-columns: minmax(0, 1fr);
		}
		.screen {
			aspect-ratio: 16/9;
		}
		.stage {
			padding: 10px;
		}
	}
</style>
