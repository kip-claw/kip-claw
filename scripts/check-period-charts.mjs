import assert from 'node:assert/strict';
import { createServer } from 'vite';

const server = await createServer({
	configFile: false,
	server: { middlewareMode: true, watch: null },
	appType: 'custom'
});
try {
	const { periods, periodChart } = await server.ssrLoadModule('/src/lib/periodChart.ts');
	const { parseDistanceMiles } = await server.ssrLoadModule('/src/lib/runs.ts');
	assert.equal(parseDistanceMiles('5K'), parseDistanceMiles('5 km'));
	assert.equal(parseDistanceMiles('10 miles'), 10);
	assert.deepEqual(periods([], 'day'), []);
	for (const [month, day] of [
		[2, 5],
		[9, 29]
	]) {
		const first = new Date(2026, month, day);
		const week = periods(
			[
				{ date: first, value: 2 },
				{ date: first, value: 3 },
				{ date: new Date(2026, month, day + 6), value: 9 }
			],
			'day'
		);
		assert.deepEqual(
			week.map((d) => d.value),
			[5, 0, 0, 0, 0, 0, 9]
		);
		assert.deepEqual(
			week.map((d) => d.average),
			[null, null, null, null, null, null, 2]
		);
	}
	const months = Array.from({ length: 48 }, (_, i) => ({ date: new Date(2021, i, 1), value: i }));
	const monthly = periods(
		months.filter((m) => m.value !== 14),
		'month'
	);
	assert.equal(monthly[11].average, 5.5);
	assert.equal(monthly[14].value, null);
	assert.equal(monthly[25].average, null);
	assert.equal(monthly[26].average, 20.5);
	for (const width of [292, 362, 600, 1120]) {
		const chart = periodChart(monthly, 'month', width);
		assert.ok(!chart.path.includes('NaN'));
		assert.ok(chart.xTicks.every((t, i) => !i || t.x - chart.xTicks[i - 1].x >= 42));
		assert.equal(chart.xTicks.at(-1).x, chart.points[36].x);
	}
	console.log('Period chart checks passed:', Intl.DateTimeFormat().resolvedOptions().timeZone);
} finally {
	await server.close();
}
