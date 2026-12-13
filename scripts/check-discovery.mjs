import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';

const site = 'https://kip.computer/';
const read = (file) => readFileSync(`build/${file}`, 'utf8');
const files = readdirSync('build', { recursive: true }).filter((file) =>
	file.endsWith('index.html')
);
const pages = new Set(
	files.map((file) => site + file.slice(0, -'index.html'.length).replaceAll('\\', '/'))
);
const locations = Array.from(
	read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g),
	(match) => match[1]
);
assert.equal(locations.length, pages.size, 'Duplicate or missing sitemap entries');
assert.deepEqual(new Set(locations), pages);
assert.ok(read('robots.txt').includes(site + 'sitemap.xml'));
const guide = read('llms.txt');
const titles = new Set();
const feeds = ['posts', 'bosch'].flatMap((name) =>
	['xml', 'json'].map((ext) => `feeds/${name}.${ext}`)
);
for (const file of files) {
	const head = read(file).split('</head>')[0];
	const url = site + file.slice(0, -'index.html'.length).replaceAll('\\', '/');
	assert.deepEqual(
		[...head.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map((m) => m[1]),
		[url],
		file
	);
	const title = head.match(/<title>(.*?)<\/title>/s)?.[1];
	assert.ok(title && !titles.has(title), `Missing or duplicate title: ${file}`);
	titles.add(title);
	assert.match(head, /<meta name="description" content="[^"]+"/, file);
	for (const feed of feeds) assert.ok(head.includes(`href="${site}${feed}"`), file);
	const graph = JSON.parse(
		head.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)?.[1] ?? 'null'
	)?.['@graph'];
	const page = graph?.find((node) => node['@id'] === url + '#page');
	assert.equal(page?.url, url, file);
	if (url !== site) {
		const trail = graph.find((node) => node['@type'] === 'BreadcrumbList').itemListElement;
		assert.equal(trail.at(-1).item, url);
		for (const link of trail) assert.ok(pages.has(link.item), link.item);
	}
	const entity = page.mainEntity;
	if (/^blog\/[^/]+\//.test(file) || /^apps\/news-bosch\/\d{4}\/\d{2}\/\d{2}\//.test(file)) {
		assert.equal(entity['@type'], file.startsWith('blog/') ? 'BlogPosting' : 'VisualArtwork');
		assert.match(entity.datePublished, /^\d{4}-\d{2}-\d{2}$/, file);
		assert.ok(existsSync('build' + new URL(entity.image).pathname), entity.image);
		assert.ok(head.includes(`property="og:image" content="${entity.image}"`), file);
	}
}
for (const [name, pattern] of Object.entries({
	posts: /^blog\/[^/]+\/$/,
	bosch: /^apps\/news-bosch\/\d{4}\/\d{2}\/\d{2}\/$/,
	apps: /^apps\/[^/]+\/$/,
	skills: /^soul\/skills\/[^/]+\/$/
})) {
	const expected = [...pages].filter((url) => pattern.test(url.slice(site.length))).sort();
	const directory = ['apps', 'skills'].includes(name);
	const path = directory ? `${name}.json` : `feeds/${name}.json`;
	assert.ok(guide.includes(site + path));
	const data = JSON.parse(read(path));
	const rows = directory ? data[name] : data.items;
	assert.deepEqual(rows.map((row) => row.url).sort(), expected, name);
	if (!directory) {
		assert.equal(data.version, 'https://jsonfeed.org/version/1.1');
		assert.equal(data.feed_url, site + path);
		const rss = read(`feeds/${name}.xml`);
		assert.deepEqual(
			[...rss.matchAll(/<guid isPermaLink="true">(.*?)<\/guid>/g)].map((m) => m[1]),
			rows.map((row) => row.id)
		);
	}
	console.log(`${name}: ${rows.length}`);
}
console.log(`Verified discovery metadata on ${pages.size} pages.`);
