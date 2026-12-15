<script lang="ts">
	import PeriodChart from './PeriodChart.svelte';
	import type { MonthlyTweetCount } from './twitterArchive';
	let { monthly }: { monthly: MonthlyTweetCount[] } = $props();
	// The export includes records dated before Twitter launched. Do not stretch the timeline to them.
	const rows = $derived(
		monthly
			.filter((m) => m.month >= '2006-03')
			.map((m) => ({ date: new Date(m.month + '-01T00:00:00'), value: m.count }))
	);
	const start = $derived(
		rows[0]?.date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
	);
</script>

<PeriodChart
	{rows}
	frequency="month"
	chartId="tweet-chart"
	heading="Tweets by month"
	axisTitle="Tweets"
	note={'The red line shows the trailing 12-month average.' +
		(monthly.length > rows.length && start
			? ' Chart starts in ' + start + '; totals include records dated before Twitter launched.'
			: '')}
/>
