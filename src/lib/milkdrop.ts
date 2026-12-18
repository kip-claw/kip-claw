type ButterchurnVisualizer = {
	connectAudio: (node: AudioNode) => void;
	loadPreset: (preset: unknown, blendTime?: number) => void;
	render: () => void;
	setRendererSize: (width: number, height: number) => void;
};

type ButterchurnModule = {
	createVisualizer?: (
		context: AudioContext,
		canvas: HTMLCanvasElement,
		options: Record<string, unknown>
	) => ButterchurnVisualizer;
	default?: ButterchurnModule;
};

type ButterchurnPresetsModule = {
	getPresets?: () => Record<string, unknown>;
	default?: ButterchurnPresetsModule;
};

export async function getPresetCollection() {
	const { default: presetsModule } = (await import('butterchurn-presets')) as {
		default: ButterchurnPresetsModule;
	};
	const presets = presetsModule?.getPresets != null ? presetsModule : presetsModule.default;
	if (!presets?.getPresets) throw new Error('Unable to load Butterchurn presets.');
	return presets.getPresets();
}

export function audioLink(value: string) {
	let url: URL;
	try {
		url = new URL(value);
	} catch {
		throw new Error('Enter a full HTTPS audio link.');
	}
	if (url.protocol !== 'https:' || url.username || url.password)
		throw new Error('Use an HTTPS link without login credentials.');
	if (/(^|\.)(youtube\.com|youtu\.be|youtube-nocookie\.com)$/i.test(url.hostname))
		throw new Error('YouTube pages are not audio files. Use a direct audio link instead.');
	return url.href;
}
export function outputFile(name: string, type: string) {
	return (
		(name
			.trim()
			.replace(/\.(mp4|webm)$/i, '')
			.replace(/[\\/]/g, '-') || 'milkdrop-social') + (type.includes('mp4') ? '.mp4' : '.webm')
	);
}
export function recordingType() {
	if (typeof MediaRecorder === 'undefined' || !HTMLCanvasElement.prototype.captureStream) return '';
	return (
		[
			'video/mp4;codecs=h264,aac',
			'video/webm;codecs=vp9,opus',
			'video/webm;codecs=vp8,opus',
			'video/webm',
			'video/mp4'
		].find((t) => MediaRecorder.isTypeSupported(t)) ?? ''
	);
}

export class Studio {
	context = new AudioContext();
	bus = this.context.createGain();
	canvas: HTMLCanvasElement;
	visualizer?: ButterchurnVisualizer;
	frame = 0;
	constructor(audio: HTMLAudioElement, canvas: HTMLCanvasElement) {
		this.canvas = canvas;
		const track = this.context.createMediaElementSource(audio);
		track.connect(this.bus);
		track.connect(this.context.destination);
	}
	async prepare(width: number, height: number, preset: string) {
		const [{ default: mod }, presets] = await Promise.all([
			import('butterchurn') as Promise<{ default: ButterchurnModule }>,
			getPresetCollection()
		]);
		if (this.context.state === 'closed') return;
		const api = mod.createVisualizer ? mod : mod.default;
		if (!api?.createVisualizer || !this.canvas.getContext('webgl2'))
			throw new Error('This visualization needs WebGL 2. Try enabling hardware acceleration.');
		if (!this.visualizer) {
			this.visualizer = api.createVisualizer(this.context, this.canvas, {
				width,
				height,
				pixelRatio: 1,
				textureRatio: 1
			});
			this.visualizer.connectAudio(this.bus);
		}
		this.visualizer.setRendererSize(width, height);
		const names = Object.keys(presets);
		const key = preset.trim();
		this.visualizer.loadPreset(
			presets[
				!key || key.toLowerCase() === 'random'
					? names[Math.floor(Math.random() * names.length)]
					: key
			] ?? presets[names[0]],
			0
		);
	}
	animate(fail: () => void) {
		this.stop();
		const tick = () => {
			try {
				this.visualizer?.render();
				this.frame = requestAnimationFrame(tick);
			} catch {
				fail();
			}
		};
		tick();
	}
	stop() {
		cancelAnimationFrame(this.frame);
	}
	close() {
		this.stop();
		void this.context.close();
	}
}

// Wait for decoded video, not just a WebM header. A slow GPU can miss a whole short clip.
async function firstFrame(source: MediaStream | Blob, signal: AbortSignal) {
	signal.throwIfAborted();
	const video = document.createElement('video');
	video.muted = true;
	video.playsInline = true;
	const url = source instanceof Blob ? URL.createObjectURL(source) : '';
	let timeout: number | undefined;
	const events = new AbortController();
	try {
		await new Promise<void>((resolve, reject) => {
			const fail = () =>
				reject(
					new Error(
						'No video frame received. Try a different preset or enable hardware acceleration.'
					)
				);
			timeout = window.setTimeout(fail, 20000);
			signal.addEventListener('abort', fail, { signal: events.signal });
			video.onerror = fail;
			video.onloadeddata = () => (video.videoWidth ? resolve() : fail());
			if (source instanceof Blob) video.src = url;
			else video.srcObject = source;
			void video.play().catch(fail);
		});
	} finally {
		events.abort();
		clearTimeout(timeout);
		video.pause();
		video.srcObject = null;
		if (url) URL.revokeObjectURL(url);
	}
}

// Route the microphone only to the analysis bus, never to the speakers.
export async function record(
	studio: Studio,
	audio: HTMLAudioElement,
	mic: MediaStream | undefined,
	seconds: number,
	fps: number,
	mimeType: string,
	signal: AbortSignal,
	started: () => void = () => {}
) {
	const { context, canvas, bus } = studio;
	const out = mic ? undefined : context.createMediaStreamDestination();
	const stream = out?.stream ?? new MediaStream(mic!.getAudioTracks());
	let input: MediaStreamAudioSourceNode | undefined;
	let recorder: MediaRecorder | undefined;
	let timer: number | undefined;
	const listeners = new AbortController();
	try {
		if (mic) {
			input = context.createMediaStreamSource(mic);
			input.connect(bus);
		}
		if (out) bus.connect(out);
		const video = canvas.captureStream(fps);
		stream.addTrack(video.getVideoTracks()[0]);
		let renderFailed = false;
		studio.animate(() => {
			renderFailed = true;
		});
		await firstFrame(video, signal);
		if (renderFailed) throw new Error('Unable to render this preset.');
		signal.throwIfAborted();

		recorder = new MediaRecorder(stream, { mimeType });
		const writer = recorder;
		const chunks: Blob[] = [];
		const blob = await new Promise<Blob>((resolve, reject) => {
			const options = { signal: listeners.signal };
			const stop = () => {
				if (writer.state === 'recording') writer.stop();
			};
			const fail = () =>
				reject(new Error('Recording interrupted. Check the source and try again.'));
			signal.throwIfAborted();
			signal.addEventListener('abort', fail, options);
			if (!mic) {
				audio.addEventListener('ended', stop, options);
				audio.addEventListener('error', fail, options);
			}
			mic
				?.getAudioTracks()[0]
				?.addEventListener('ended', () => reject(new Error('Microphone disconnected.')), options);
			canvas.addEventListener('webglcontextlost', fail, options);
			writer.onerror = () =>
				reject(new Error('The browser encoder stopped. Try a lower frame rate.'));
			writer.ondataavailable = (e) => {
				if (e.data.size) chunks.push(e.data);
			};
			writer.onstop = () =>
				chunks.length ? resolve(new Blob(chunks, { type: writer.mimeType || mimeType })) : fail();
			studio.animate(() => reject(new Error('Unable to render this preset.')));
			writer.start(1000);
			started();
			timer = window.setTimeout(stop, seconds * 1000);
			if (!mic) void audio.play().catch(fail);
		});
		studio.stop();
		audio.pause();
		mic?.getTracks().forEach((t) => t.stop());
		await firstFrame(blob, signal);
		return blob;
	} finally {
		listeners.abort();
		clearTimeout(timer);
		studio.stop();
		audio.pause();
		if (recorder?.state === 'recording') recorder.stop();
		stream.getTracks().forEach((track) => track.stop());
		input?.disconnect();
		if (out) bus.disconnect(out);
	}
}

export async function linkedAudio(url: string, signal: AbortSignal) {
	const limit = 100_000_000;
	const response = await fetch(audioLink(url), {
		signal,
		credentials: 'omit',
		referrerPolicy: 'no-referrer'
	});
	if (!response.ok || !response.body)
		throw new Error('Audio host returned HTTP ' + response.status + '.');
	const reader = response.body.getReader();
	const chunks: Uint8Array<ArrayBuffer>[] = [];
	let total = 0;
	while (true) {
		const { done, value } = await reader.read();
		if (done) break;
		total += value.length;
		if (total > limit) {
			await reader.cancel();
			throw new Error('Linked audio exceeds 100 MB. Choose a local file instead.');
		}
		chunks.push(new Uint8Array(value));
	}
	return new Blob(chunks, { type: response.headers.get('Content-Type') || '' });
}
