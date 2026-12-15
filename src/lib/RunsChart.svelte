<script lang="ts">
	import PeriodChart from './PeriodChart.svelte';
	import { parseRunDate, parseDistanceMiles, type Run } from './runs';
	let { runs }: { runs: Run[] } = $props();
	const rows = $derived(
		runs.map((r) => ({ date: parseRunDate(r.date), value: parseDistanceMiles(r.distance) }))
	);
</script>

<PeriodChart
	{rows}
	frequency="day"
	chartId="runs-chart"
	heading="Daily distance"
	axisTitle="Miles"
	note="Bars show miles logged each day. The red line averages seven days, including days without a run."
/>
