type Day = { date: string; searches: number; errors: number; elapsedMs: number };

export function searchUsage(days: Day[]) {
	let total = 0,
		active = 0,
		errors = 0,
		elapsed = 0;
	const rows = days.map((day) => {
		total += day.searches;
		if (day.searches > 0) active++;
		errors += day.errors;
		elapsed += day.elapsedMs;
		// Keep the New York calendar label in every viewer's time zone.
		return { date: new Date(day.date + 'T00:00:00'), value: day.searches };
	});
	return { total, active, errors, meanMs: total ? Math.round(elapsed / total) : null, rows };
}
