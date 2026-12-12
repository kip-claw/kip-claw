import assert from 'node:assert/strict';
import { rollingMeans } from '../src/lib/rollingMeans.ts';
const day = 86400000;
for (const times of [
	[],
	[0],
	[0, 1, 1, 7, 7, 8, 8.01, 16, 20, 35],
	Array.from({ length: 400 }, (_, i) => Math.floor(i / 3) * 0.17)
]) {
	const rows = times.map((time, i) => ({ date: new Date(time * day), value: (i * 7.35) % 19 }));
	for (const span of [day, 7 * day]) {
		const actual = rollingMeans(
			rows,
			(r) => r.date,
			(r) => r.value,
			span
		);
		assert.equal(actual.length, rows.length);
		for (const [i, { date }] of rows.entries()) {
			const window = rows.filter((r) => +r.date >= +date - span && r.date <= date);
			const expected = window.reduce((sum, r) => sum + r.value, 0) / window.length;
			assert.ok(Math.abs(actual[i] - expected) < 1e-9, `Mismatch at ${date}`);
		}
	}
}
console.log('Rolling averages match full scans.');
