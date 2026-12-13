import { posts } from '$lib/posts';
import publishedSkills from '$lib/publishedSkills.json';
import { entryHref, getNewsBoschMonths, getNewsBoschYears, newsBoschEntries } from '$lib/newsBosch';

const site = 'https://kip.computer';

const staticPages = [
	'/',
	'/blog/',
	'/stats/',
	'/soul/',
	'/apps/',
	...Object.keys(import.meta.glob('../apps/*/copy.yaml')).map((path) =>
		path.slice(2, -'copy.yaml'.length)
	)
];

export const prerender = true;

export async function GET() {
	const skillUrls = publishedSkills.map(({ slug }) => `${site}/soul/skills/${slug}/`);
	// Only indexes whose displayed contents change with each publication have known update dates.
	const updated = new Map<string, string | undefined>([
		[`${site}/blog/`, posts[0]?.date],
		[`${site}/apps/news-bosch/`, newsBoschEntries[0]?.date]
	]);
	for (const year of getNewsBoschYears())
		updated.set(site + year.href, year.months[0]?.entries[0]?.date);
	for (const month of getNewsBoschMonths()) updated.set(site + month.href, month.entries[0]?.date);

	const urls = [
		...staticPages.map((path) => `${site}${path}`),
		...posts.map((post) => `${site}/blog/${post.slug}/`),
		...getNewsBoschYears().map((year) => `${site}${year.href}`),
		...getNewsBoschMonths().map((month) => `${site}${month.href}`),
		...newsBoschEntries.map((entry) => `${site}${entryHref(entry)}`),
		...skillUrls
	];

	const xml = [
		'<?xml version="1.0" encoding="UTF-8"?>',
		'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
		...urls.map((loc) => {
			const date = updated.get(loc);
			return `\t<url><loc>${loc}</loc>${date ? `<lastmod>${date}</lastmod>` : ''}</url>`;
		}),
		'</urlset>'
	].join('\n');

	return new Response(xml, {
		headers: {
			'Content-Type': 'application/xml'
		}
	});
}
