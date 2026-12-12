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
	'/apps/domains/',
	'/apps/milkdrop/',
	'/apps/news-bosch/',
	'/apps/humidor/',
	'/apps/nyc/',
	'/apps/runs/',
	'/apps/twitter/'
];

export const prerender = true;

export async function GET() {
	const skillUrls = publishedSkills.map(({ slug }) => `${site}/soul/skills/${slug}/`);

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
		...urls.map((loc) => `\t<url>\n\t\t<loc>${loc}</loc>\n\t</url>`),
		'</urlset>'
	].join('\n');

	return new Response(xml, {
		headers: {
			'Content-Type': 'application/xml'
		}
	});
}
