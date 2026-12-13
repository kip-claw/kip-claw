import { json } from '@sveltejs/kit';
import type { PageCopy } from './copy';
import { editionDescription, entryHref, newsBoschEntries } from './newsBosch';
import { posts } from './posts';
import blog from '../routes/blog/copy.yaml';
import bosch from '../routes/apps/news-bosch/copy.yaml';

const site = 'https://kip.computer';

type Feed = {
	name: 'posts' | 'bosch';
	seo: PageCopy['seo'];
	items: { title: string; url: string; description: string; date: string; image?: string }[];
};

export const postsFeed: Feed = {
	name: 'posts',
	seo: (blog as PageCopy).seo,
	items: posts.map(({ slug, title, description, date }) => ({
		title,
		url: `${site}/blog/${slug}/`,
		description,
		date
	}))
};

export const boschFeed: Feed = {
	name: 'bosch',
	seo: (bosch as PageCopy).seo,
	items: newsBoschEntries.map((entry) => ({
		title: `The Daily Bosch: ${entry.displayDate}`,
		url: `${site}${entryHref(entry)}`,
		description: editionDescription(entry),
		date: entry.date,
		image: `${site}${entry.image}`
	}))
};

// Both listings supply calendar dates only. Use the same UTC day boundary in both formats.
function publicationDay(date: string) {
	return new Date(`${date}T00:00:00Z`);
}

export function jsonFeed({ name, seo, items }: Feed) {
	return json(
		{
			version: 'https://jsonfeed.org/version/1.1',
			title: seo.title,
			home_page_url: seo.url,
			feed_url: `${site}/feeds/${name}.json`,
			description: seo.description,
			language: 'en',
			items: items.map(({ title, url, description, date, image }) => ({
				id: url,
				url,
				title,
				content_text: description,
				date_published: publicationDay(date).toISOString(),
				image
			}))
		},
		{ headers: { 'Content-Type': 'application/feed+json; charset=utf-8' } }
	);
}

function xml(value: string) {
	return value
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;')
		.replaceAll("'", '&apos;');
}

export function rssFeed({ name, seo, items }: Feed) {
	const body = [
		'<?xml version="1.0" encoding="UTF-8"?>',
		'<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/">',
		'<channel>',
		`<title>${xml(seo.title)}</title>`,
		`<link>${xml(seo.url)}</link>`,
		`<atom:link href="${site}/feeds/${name}.xml" rel="self" type="application/rss+xml" />`,
		`<description>${xml(seo.description)}</description>`,
		'<language>en</language>',
		...items.flatMap(({ title, url, description, date, image }) => [
			'<item>',
			`<title>${xml(title)}</title>`,
			`<link>${xml(url)}</link>`,
			`<guid isPermaLink="true">${xml(url)}</guid>`,
			`<pubDate>${publicationDay(date).toUTCString()}</pubDate>`,
			`<description>${xml(description)}</description>`,
			...(image ? [`<media:content url="${xml(image)}" medium="image" />`] : []),
			'</item>'
		]),
		'</channel>',
		'</rss>'
	].join('\n');

	return new Response(body, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
