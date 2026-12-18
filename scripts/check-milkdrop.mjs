import assert from 'node:assert/strict';
import { audioLink, outputFile, recordingType, record } from '../src/lib/milkdrop.ts';
assert.equal(audioLink('https://music.example/a b.mp3?x=1'), 'https://music.example/a%20b.mp3?x=1');
for (const link of [
	'',
	'file:///song',
	'http://example.com',
	'https://user:pass@example.org',
	'https://www.youtube.com/watch?v=x',
	'https://youtu.be/x',
	'javascript:void(0)'
])
	assert.throws(() => audioLink(link));
assert.equal(outputFile(' track.MP4 ', 'video/webm'), 'track.webm');
assert.equal(outputFile('', 'video/mp4;codecs=h264,aac'), 'milkdrop-social.mp4');
assert.equal(recordingType(), '');
let disconnected = false,
	stopped = false,
	paused = false;
const studio = {
	context: {
		createMediaStreamDestination: () => ({
			stream: {
				getTracks: () => [
					{
						stop() {
							stopped = true;
						}
					}
				],
				addTrack() {}
			}
		})
	},
	canvas: {
		captureStream() {
			throw new Error('capture failed');
		}
	},
	bus: {
		connect() {},
		disconnect() {
			disconnected = true;
		}
	},
	stop() {}
};
await assert.rejects(
	record(
		studio,
		{
			pause() {
				paused = true;
			}
		},
		undefined,
		5,
		30,
		'video/webm',
		new AbortController().signal
	),
	/capture failed/
);
assert.ok(disconnected && stopped && paused);
console.log('MilkDrop checks passed');
