import type { PageServerLoad } from './$types';
import { getLatestSnapshot, buildHeatmap, getCronSummary } from '$lib/cronJobs';
import type { CronJobSnapshot } from '$lib/cronJobs';
import { getPiHealthSummary, parsePiHealthData } from '$lib/piHealth';
import openclawConfig from '$lib/openclawConfig.json';
import openclawJobs from '$lib/openclawJobs.json';
import piHealthData from '$lib/piHealth.json';
import transcriptionData from '$lib/transcriptionDiagnostics.json';
import cronJobNames from '$lib/cronJobNames.json';
import { parseSpeedTestsData } from '$lib/speedTests';

export const csr = true;

export const load: PageServerLoad = async ({ fetch }) => {
	const res = await fetch('/data/speedTests.json');
	const latestConfig = openclawConfig.at(-1);
	const activeJobSet = new Set(cronJobNames as string[]);
	const filteredJobs = (openclawJobs as CronJobSnapshot[]).filter((r) =>
		activeJobSet.has(r.jobName)
	);
	const cronLatest = getLatestSnapshot(filteredJobs);
	const cronHeatmap = buildHeatmap(filteredJobs, 30);
	const cronSummary = getCronSummary(cronLatest);
	const piHealth = getPiHealthSummary(parsePiHealthData(piHealthData));
	const piLatest = piHealth.latest;

	// Keep the rolling 30-day window in the browser; omit unused diagnostics and health checks.
	const requests = transcriptionData.requests.map(
		({ timestamp, outcome, audioSeconds, realTimeFactor, model }) => ({
			timestamp,
			outcome,
			audioSeconds,
			realTimeFactor,
			model
		})
	);
	const temperatures = piHealth.sorted.map(({ timestamp, cpuTempC, gpuTempC }) => ({
		timestamp,
		cpuTempC,
		gpuTempC
	}));
	return {
		speedTests: parseSpeedTestsData(await res.json()),
		latestConfig,
		cronHeatmap,
		cronSummary,
		piLatest,
		temperatures,
		requests
	};
};
