import type { PageServerLoad } from './$types';
import { getDomainRunSummaries, parseCloudflareDomainData } from '$lib/cloudflareDomains';

export const csr = true;

export const load: PageServerLoad = async ({ fetch }) => {
	const res = await fetch('/data/cloudflareDomains.json');
	let raw: unknown = null;
	if (res.ok) {
		const text = await res.text();
		if (text.trim()) {
			try {
				raw = JSON.parse(text);
			} catch {
				raw = null;
			}
		}
	}
	const { domains, summary, history, generatedAt } = parseCloudflareDomainData(raw);
	return { domainData: { domains, summary, generatedAt }, runs: getDomainRunSummaries(history) };
};
