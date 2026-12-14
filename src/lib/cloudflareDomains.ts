import { median } from 'd3-array';
export type DomainCheckStatus = 'ok' | 'warn' | 'fail';

export type CloudflareDomainCheck = {
	timestamp: string;
	domain: string;
	target: string;
	label: string;
	source: string;
	provider: string;
	zoneStatus: string;
	paused: boolean;
	plan: string;
	dnsOk: boolean;
	ips: string[];
	pingOk: boolean;
	pingAvgMs: number | null;
	httpsOk: boolean;
	httpStatus: number | null;
	responseMs: number | null;
	tlsDaysLeft: number | null;
	finalUrl: string;
	remoteIp: string;
	error: string;
	status: DomainCheckStatus;
};

export type CloudflareDomainSummary = {
	total: number;
	ok: number;
	warn: number;
	fail: number;
};

export type CloudflareDomainData = {
	generatedAt: string;
	summary: CloudflareDomainSummary;
	domains: CloudflareDomainCheck[];
	history: CloudflareDomainCheck[];
};

const isStatus = (value: unknown): value is DomainCheckStatus =>
	value === 'ok' || value === 'warn' || value === 'fail';

const toNumberOrNull = (value: unknown): number | null =>
	typeof value === 'number' && Number.isFinite(value) ? value : null;

const parseCheck = (value: unknown): CloudflareDomainCheck | null => {
	if (!value || typeof value !== 'object') return null;
	const candidate = value as Record<string, unknown>;
	if (
		typeof candidate.timestamp !== 'string' ||
		typeof candidate.domain !== 'string' ||
		typeof candidate.zoneStatus !== 'string' ||
		typeof candidate.paused !== 'boolean' ||
		typeof candidate.plan !== 'string' ||
		typeof candidate.dnsOk !== 'boolean' ||
		!Array.isArray(candidate.ips) ||
		typeof candidate.pingOk !== 'boolean' ||
		typeof candidate.httpsOk !== 'boolean' ||
		typeof candidate.finalUrl !== 'string' ||
		typeof candidate.remoteIp !== 'string' ||
		typeof candidate.error !== 'string' ||
		!isStatus(candidate.status)
	) {
		return null;
	}

	return {
		timestamp: candidate.timestamp,
		domain: candidate.domain,
		target:
			typeof candidate.target === 'string' && candidate.target
				? candidate.target
				: `https://${candidate.domain}/`,
		label:
			typeof candidate.label === 'string' && candidate.label
				? candidate.label
				: typeof candidate.target === 'string' && candidate.target
					? candidate.target
					: candidate.domain,
		source:
			typeof candidate.source === 'string' && candidate.source ? candidate.source : 'cloudflare',
		provider:
			typeof candidate.provider === 'string' && candidate.provider
				? candidate.provider
				: 'cloudflare',
		zoneStatus: candidate.zoneStatus,
		paused: candidate.paused,
		plan: candidate.plan,
		dnsOk: candidate.dnsOk,
		ips: candidate.ips.filter((ip): ip is string => typeof ip === 'string'),
		pingOk: candidate.pingOk,
		pingAvgMs: toNumberOrNull(candidate.pingAvgMs),
		httpsOk: candidate.httpsOk,
		httpStatus: toNumberOrNull(candidate.httpStatus),
		responseMs: toNumberOrNull(candidate.responseMs),
		tlsDaysLeft: toNumberOrNull(candidate.tlsDaysLeft),
		finalUrl: candidate.finalUrl,
		remoteIp: candidate.remoteIp,
		error: candidate.error,
		status: candidate.status
	};
};

export const parseCloudflareDomainData = (raw: unknown): CloudflareDomainData => {
	const data = (raw ?? {}) as Partial<CloudflareDomainData>;
	const domains = Array.isArray(data.domains)
		? data.domains.map(parseCheck).filter((row): row is CloudflareDomainCheck => !!row)
		: [];
	const history = Array.isArray(data.history)
		? data.history.map(parseCheck).filter((row): row is CloudflareDomainCheck => !!row)
		: domains;

	return {
		generatedAt: typeof data.generatedAt === 'string' ? data.generatedAt : '',
		summary: {
			total: domains.length,
			ok: domains.filter((d) => d.status === 'ok').length,
			warn: domains.filter((d) => d.status === 'warn').length,
			fail: domains.filter((d) => d.status === 'fail').length
		},
		domains,
		history
	};
};
export type DomainRunSummary = { timestamp: string; medianMs: number | null };

export function getDomainRunSummaries(history: CloudflareDomainCheck[]): DomainRunSummary[] {
	const groups = new Map<number, CloudflareDomainCheck[]>();
	for (const row of history) {
		const time = Date.parse(row.timestamp);
		if (!Number.isFinite(time)) continue;
		const group = groups.get(time) ?? [];
		group.push(row);
		groups.set(time, group);
	}
	const batches = [...groups].sort(([a], [b]) => a - b);
	// The feed keeps a fixed number of rows and can cut through the oldest batch.
	if (batches.length > 1 && batches[0][1].length < batches[1][1].length) batches.shift();
	const day = 86400000;
	return batches.map(([time, checks], i) => {
		let first = i;
		while (first > 0 && batches[first - 1][0] > time - day) first--;
		const values = batches
			.slice(first, i + 1)
			.flatMap(([, batch]) => batch.filter(validResponse).map((row) => row.responseMs!));
		return {
			timestamp: new Date(time).toISOString(),
			medianMs: checks.some(validResponse) ? (median(values) ?? null) : null
		};
	});
}
export const validResponse = (check: CloudflareDomainCheck) =>
	check.httpsOk && check.responseMs !== null && check.responseMs >= 0;
const eastern = new Intl.DateTimeFormat('en-US', {
	timeZone: 'America/New_York',
	month: 'short',
	day: 'numeric',
	year: 'numeric',
	hour: 'numeric',
	minute: '2-digit',
	timeZoneName: 'short'
});
export const formatDomainDateTime = (stamp: string) =>
	Number.isFinite(Date.parse(stamp)) ? eastern.format(new Date(stamp)) : 'Time unavailable';
