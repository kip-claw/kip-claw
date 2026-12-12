// Inputs are sorted by time. Include both endpoints and all samples tied at the current time.
export function rollingMeans<T>(
	rows: T[],
	date: (row: T) => Date,
	value: (row: T) => number,
	span: number
) {
	let start = 0;
	let end = 0;
	let total = 0;
	return rows.map((row) => {
		const now = +date(row);
		while (end < rows.length && +date(rows[end]) <= now) total += value(rows[end++]);
		while (start < end && +date(rows[start]) < now - span) total -= value(rows[start++]);
		return total / (end - start);
	});
}
