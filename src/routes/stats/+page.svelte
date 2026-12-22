<script lang="ts">
	import ArticlePage from '$lib/ArticlePage.svelte';
	import ArchiveBoxChart from '$lib/ArchiveBoxChart.svelte';
	import CronHeatmap from '$lib/CronHeatmap.svelte';
	import NasHealthChart from '$lib/NasHealthChart.svelte';
	import PageHeader from '$lib/PageHeader.svelte';
	import PiHealthChart from '$lib/PiHealthChart.svelte';
	import SearchEngines from '$lib/SearchEngines.svelte';
	import PeriodChart from '$lib/PeriodChart.svelte';
	import searchData from '$lib/searchEngines.json';
	import { searchUsage } from '$lib/searchUsage';
	import Seo from '$lib/Seo.svelte';
	import SpeedChart from '$lib/SpeedChart.svelte';
	import SpeedTestTable from '$lib/SpeedTestTable.svelte';
	import StatGrid from '$lib/StatGrid.svelte';
	import StatItem from '$lib/StatItem.svelte';
	import TokenUsageChart from '$lib/TokenUsageChart.svelte';
	import TranscriptionChart from '$lib/TranscriptionChart.svelte';
	import type { PageCopy } from '$lib/copy';
	import { getNasHealthSummary, normalizeSmartStatus, parseNasHealthData } from '$lib/nasHealth';
	import { getSpeedTestsSummary } from '$lib/speedTests';
	import { getTranscriptionSummary } from '$lib/transcriptionDiagnostics';
	import { getTokenUsageSummary, tokenUsageData } from '$lib/tokenUsage';
	import { archiveboxStats } from '$lib/archiveboxStats';
	import nasHealthData from '$lib/nasHealth.json';
	import copyData from './copy.yaml';
	import type { PageData } from './$types';

	type Props = {
		data: PageData;
	};

	let { data }: Props = $props();

	const copy = copyData as PageCopy<{
		openClawHeading: string;
		cronHeading: string;
		piHeading: string;
		nasHeading: string;
		transcriptionHeading: string;
		searchHeading: string;
		archiveboxHeading: string;
		speedHeading: string;
		labels: {
			version: string;
			model: string;
			skills: string;
			tokens30d: string;
			turns30d: string;
			avgTokensPerTurn: string;
			cronOk: string;
			cronErrored: string;
			cronAvgDuration: string;
			piCpuTemp: string;
			piRam: string;
			piDisk: string;
			piUptime: string;
			nasUsed: string;
			nasTotal: string;
			nasSmart: string;
			transcriptionModel: string;
			transcriptionReliability: string;
			transcriptionUsage: string;
			searchTotal: string;
			searchActive: string;
			searchMean: string;
			searchErrors: string;
			archiveboxVersion: string;
			archiveboxItems: string;
			archiveboxSize: string;
			latestDownload: string;
			averageDownload: string;
			latestUpload: string;
			averageUpload: string;
		};
		charts: {
			download: string;
			upload: string;
			temperature: string;
			nasSpace: string;
			transcriptionSpeed: string;
			searchDaily: string;
			archiveboxGrowth: string;
			tokenUsage: string;
		};
	}>;

	const summary = $derived(getSpeedTestsSummary(data.speedTests));
	const latestConfig = $derived(data.latestConfig);
	const cronHeatmap = $derived(data.cronHeatmap);
	const cronSummary = $derived(data.cronSummary);
	const piLatest = $derived(data.piLatest);
	const nasHealth = getNasHealthSummary(parseNasHealthData(nasHealthData));
	const nasLatest = nasHealth.latest;
	const transcription = $derived(getTranscriptionSummary({ requests: data.requests }));
	const search = searchUsage(searchData.daily);
	const searchStart = search.rows[0]?.date.toLocaleDateString('en-US', { dateStyle: 'long' });
	const tokenUsage = getTokenUsageSummary(tokenUsageData);
	const formatTokens = (value: number) =>
		value >= 1e6 ? `${(value / 1e6).toFixed(1)}M` : new Intl.NumberFormat('en-US').format(value);
	const formatCount = (value: number) => new Intl.NumberFormat('en-US').format(value);
	const formatGigabytes = (value: number) => `${(value / 1e9).toFixed(1)}`;
</script>

<Seo {...copy.seo} />

<ArticlePage wide>
	<PageHeader {...copy.header!} />

	<h2 class="stats-section">{copy.openClawHeading}</h2>

	<StatGrid label="OpenClaw system status" columns={3}>
		<StatItem label={copy.labels.version} value={latestConfig?.version ?? '—'} />
		<StatItem label={copy.labels.model} value={latestConfig?.primaryModel ?? '—'} />
		<StatItem label={copy.labels.skills} value={latestConfig?.skillsCount ?? '—'} />
		<StatItem
			label={copy.labels.tokens30d}
			value={tokenUsage.days.length ? formatTokens(tokenUsage.tokens30d) : '—'}
		/>
		<StatItem
			label={copy.labels.turns30d}
			value={tokenUsage.days.length ? formatCount(tokenUsage.calls30d) : '—'}
		/>
		<StatItem
			label={copy.labels.avgTokensPerTurn}
			value={tokenUsage.calls30d ? formatTokens(tokenUsage.avgPerTurn) : '—'}
		/>
	</StatGrid>

	<TokenUsageChart rows={tokenUsage.days} title={copy.charts.tokenUsage} chartId="token-usage" />

	<h2 class="stats-section">{copy.piHeading}</h2>

	<StatGrid label="Pi hardware summary">
		<StatItem
			label={copy.labels.piCpuTemp}
			value={piLatest ? piLatest.cpuTempC.toFixed(1) : '—'}
			unit="°C"
		/>
		<StatItem
			label={copy.labels.piRam}
			value={piLatest
				? `${(piLatest.ramUsedMb / 1024).toFixed(1)} / ${(piLatest.ramTotalMb / 1024).toFixed(1)}`
				: '—'}
			unit="GB"
		/>
		<StatItem
			label={copy.labels.piDisk}
			value={piLatest ? `${piLatest.diskUsedGb} / ${piLatest.diskTotalGb}` : '—'}
			unit="GB"
		/>
		<StatItem
			label={copy.labels.piUptime}
			value={piLatest ? piLatest.uptimeDays.toFixed(0) : '—'}
			unit="days"
		/>
	</StatGrid>

	<PiHealthChart
		rows={data.temperatures}
		title={copy.charts.temperature}
		chartId="pi-temperature"
	/>

	<h2 class="stats-section">{copy.cronHeading}</h2>

	<StatGrid label="Cron job summary" columns={3}>
		<StatItem label={copy.labels.cronOk} value={cronSummary.ok} />
		<StatItem label={copy.labels.cronErrored} value={cronSummary.errored} />
		<StatItem
			label={copy.labels.cronAvgDuration}
			value={`${cronSummary.avgDuration.toFixed(0)}s`}
		/>
	</StatGrid>

	<CronHeatmap rows={cronHeatmap.rows} dates={cronHeatmap.dates} />

	<h2 class="stats-section">{copy.nasHeading}</h2>

	<StatGrid label="NAS storage summary" columns={3}>
		<StatItem
			label={copy.labels.nasUsed}
			value={nasLatest ? nasLatest.usedPercent.toFixed(0) : '—'}
			unit="%"
		/>
		<StatItem
			label={copy.labels.nasTotal}
			value={nasLatest ? nasLatest.totalGb.toFixed(0) : '—'}
			unit="GB"
		/>
		<StatItem
			label={copy.labels.nasSmart}
			value={nasLatest ? normalizeSmartStatus(nasLatest.smartStatus) : '—'}
		/>
	</StatGrid>

	<NasHealthChart rows={nasHealth.sorted} title={copy.charts.nasSpace} chartId="nas-space" />

	<h2 class="stats-section">{copy.transcriptionHeading}</h2>

	<StatGrid label="Voice transcription summary" columns={3}>
		<StatItem label={copy.labels.transcriptionModel} value={transcription.model} />
		<StatItem
			label={copy.labels.transcriptionReliability}
			value={transcription.requests.length ? transcription.successRate.toFixed(0) : '—'}
			unit={transcription.requests.length ? '%' : undefined}
		/>
		<StatItem
			label={copy.labels.transcriptionUsage}
			value={transcription.audioMinutes.toFixed(1)}
			unit="minutes"
		/>
	</StatGrid>

	<TranscriptionChart
		rows={transcription.requests}
		title={copy.charts.transcriptionSpeed}
		chartId="transcription-speed"
	/>

	<h2 class="stats-section" id="search-engine">{copy.searchHeading}</h2>
	<StatGrid label="Search engine usage">
		<StatItem label={copy.labels.searchTotal} value={formatCount(search.total)} />
		<StatItem label={copy.labels.searchActive} value={formatCount(search.active)} />
		<StatItem
			label={copy.labels.searchMean}
			value={search.meanMs === null ? '—' : formatCount(search.meanMs)}
			unit={search.meanMs === null ? undefined : 'ms'}
		/>
		<StatItem label={copy.labels.searchErrors} value={formatCount(search.errors)} />
	</StatGrid>
	<p class="search-note">
		SearXNG counts each search once, even when it asks several engines.
		{#if searchStart}Totals since {searchStart} include the current partial day.{/if}
	</p>
	{#if search.rows.length > 1}
		<PeriodChart
			rows={search.rows}
			frequency="day"
			chartId="daily-searches"
			heading={copy.charts.searchDaily}
			axisTitle="Searches"
			unit="searches"
			note="Daily search requests in New York time. The line shows the trailing average after seven days."
		/>
	{/if}
	<p class="search-note">
		HTTP errors count failed requests to SearXNG, not failures at individual engines. Engine scores
		and response times reset when SearXNG restarts. A dash means no timing was reported.
	</p>
	<SearchEngines />

	<h2 class="stats-section">{copy.archiveboxHeading}</h2>
	<StatGrid label="ArchiveBox collection summary" columns={3}>
		<StatItem label={copy.labels.archiveboxVersion} value={archiveboxStats.version} />
		<StatItem label={copy.labels.archiveboxItems} value={formatCount(archiveboxStats.items)} />
		<StatItem
			label={copy.labels.archiveboxSize}
			value={formatGigabytes(archiveboxStats.dataBytes)}
			unit="GB"
		/>
	</StatGrid>
	<ArchiveBoxChart
		rows={archiveboxStats.history}
		title={copy.charts.archiveboxGrowth}
		chartId="archivebox-growth"
	/>

	<h2 class="stats-section">{copy.speedHeading}</h2>

	<StatGrid label="Speed test summary">
		<StatItem
			label={copy.labels.latestDownload}
			value={summary.latest?.downloadMbps.toFixed(0) ?? '—'}
			unit="Mbps"
		/>
		<StatItem
			label={copy.labels.averageDownload}
			value={summary.averageDownload.toFixed(0)}
			unit="Mbps"
		/>
		<StatItem
			label={copy.labels.latestUpload}
			value={summary.latest?.uploadMbps.toFixed(0) ?? '—'}
			unit="Mbps"
		/>
		<StatItem
			label={copy.labels.averageUpload}
			value={summary.averageUpload.toFixed(0)}
			unit="Mbps"
		/>
	</StatGrid>

	<div class="charts-grid">
		<SpeedChart
			tests={data.speedTests}
			metric="download"
			title={copy.charts.download}
			chartId="download-speed"
		/>
		<SpeedChart
			tests={data.speedTests}
			metric="upload"
			title={copy.charts.upload}
			chartId="upload-speed"
		/>
	</div>

	<SpeedTestTable tests={data.speedTests} />
</ArticlePage>

<style>
	.search-note {
		color: var(--color-muted);
		font-size: var(--font-size-sm);
		margin: 0 0 var(--space-5);
	}
	.stats-section ~ :global(.chart-container),
	.charts-grid {
		--series-blue: #2b6cb0;
		--threshold: #b35b05;
		--axis-size: 12px;
	}
	.charts-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--space-7);
		margin-bottom: var(--space-5);
	}

	@media (max-width: 760px) {
		.charts-grid {
			grid-template-columns: 1fr;
			gap: var(--space-8);
		}
	}
</style>
