import assert from 'node:assert/strict';
import { createServer } from 'vite';
import sample from '../src/lib/searchDiagnostics.json' with { type: 'json' };
const server = await createServer({
	configFile: false,
	server: { middlewareMode: true, watch: null },
	appType: 'custom'
});
try {
	const { summarizeSearches, buildSearchChart } = await server.ssrLoadModule(
		'/src/lib/searchDiagnostics.ts'
	);
	assert.deepEqual(Object.keys(sample).sort(), ['date', 'responseMs']);
	assert.match(sample.date, /^\d{4}-\d{2}-\d{2}$/);
	assert.ok(sample.responseMs.every((ms) => ms === null || (Number.isFinite(ms) && ms >= 0)));
	assert.deepEqual(summarizeSearches([800, null, 401]), {
		total: 3,
		withResults: 2,
		medianMs: 600.5
	});
	assert.equal(summarizeSearches([null]).medianMs, undefined);
	assert.equal(summarizeSearches([]).total, 0);
	assert.equal(summarizeSearches([0, 300, 200]).medianMs, 200);
	for (const width of [292, 362, 680, 728, 1120]) {
		for (const times of [sample.responseMs, [null], [0, 1000, null], [400, 801, 1600]]) {
			const { frame, bars, baseline } = buildSearchChart(times, width);
			assert.equal(frame.width, width);
			assert.equal(bars.length, times.length);
			assert.ok(frame.xTicks.every((tick, i) => !i || tick.x - frame.xTicks[i - 1].x >= 31.99));
			assert.equal(frame.xTicks.at(-1).label, String(times.length));
			for (const [i, bar] of bars.entries()) {
				assert.ok(
					bar.center - bar.width / 2 >= frame.margin.left &&
						bar.center + bar.width / 2 <= width - frame.margin.right
				);
				if (times[i] === null) assert.equal(bar.y, null);
				else assert.ok(bar.y >= frame.margin.top && bar.y <= baseline);
			}
		}
	}
	console.log('Passed: search summary, data fields, missing results and responsive chart.');
} finally {
	await server.close();
}
