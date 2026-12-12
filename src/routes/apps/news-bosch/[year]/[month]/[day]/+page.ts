import { error } from '@sveltejs/kit';
import { editionIndex, newsBoschEntries } from '$lib/newsBosch';
import type { EntryGenerator, PageLoad } from './$types';

export const prerender = true;

export const entries: EntryGenerator = () =>
	newsBoschEntries.map((entry) => {
		const [year, month, day] = entry.date.split('-');
		return { year, month, day };
	});

export const load: PageLoad = ({ params }) => {
	const index = editionIndex.get(`${params.year}-${params.month}-${params.day}`);
	if (index === undefined) throw error(404, 'Edition not found');
	const entry = newsBoschEntries[index];
	return {
		entry,
		newer: index > 0 ? newsBoschEntries[index - 1] : null,
		older: index < newsBoschEntries.length - 1 ? newsBoschEntries[index + 1] : null
	};
};
