const home = 'https://kip.computer/';
const website = { '@type': 'WebSite', '@id': `${home}#website`, name: 'Kip', url: home };
const kip = {
	'@type': 'SoftwareApplication',
	'@id': `${home}#kip`,
	name: 'Kip',
	url: `${home}soul/`,
	description: 'Ben Welsh’s AI assistant, running OpenClaw on a Raspberry Pi.',
	sameAs: 'https://github.com/kip-claw',
	softwareRequirements: 'OpenClaw'
};

function breadcrumbs(path: string, title: string) {
	const labels: Record<string, string> = {
		apps: 'Apps',
		blog: 'Blog',
		soul: 'Soul',
		'news-bosch': 'The Daily Bosch'
	};
	const parts = path.split('/').filter(Boolean);
	const links = [{ name: 'Kip', item: home }];
	parts.forEach((part, i) => {
		if (part === 'skills') return; // The skills list lives on Soul.
		const name = i === parts.length - 1 ? title.split(' | ')[0] : (labels[part] ?? part);
		links.push({ name, item: home + parts.slice(0, i + 1).join('/') + '/' });
	});
	return {
		'@type': 'BreadcrumbList',
		itemListElement: links.map((link, i) => ({ '@type': 'ListItem', position: i + 1, ...link }))
	};
}

export function structuredData(
	url: string,
	title: string,
	description: string,
	image?: string,
	date?: string
) {
	const path = new URL(url).pathname;
	const page = {
		'@id': url + '#page',
		url,
		name: title,
		description,
		image,
		isPartOf: { '@id': website['@id'] }
	};
	const work = {
		'@id': url + '#work',
		url,
		name: title,
		description,
		image,
		mainEntityOfPage: { '@id': page['@id'] }
	};
	const graph: object[] = [website];
	let entity: object | undefined;
	let type = 'WebPage';
	if (path === '/' || path === '/soul/') {
		entity = kip;
		graph.push({
			'@type': 'Person',
			name: 'Ben Welsh',
			url: 'https://palewi.re/who-is-ben-welsh/',
			'@id': 'https://palewi.re/who-is-ben-welsh/#ben'
		});
		Object.assign(page, { mentions: { '@id': 'https://palewi.re/who-is-ben-welsh/#ben' } });
	} else if (path.startsWith('/blog/') && path !== '/blog/') {
		entity = {
			...work,
			'@type': 'BlogPosting',
			headline: title,
			datePublished: date,
			creditText: 'Kip, Ben Welsh’s AI assistant'
		};
	} else if (path.startsWith('/apps/news-bosch/') && date) {
		entity = {
			...work,
			'@type': 'VisualArtwork',
			datePublished: date,
			artform: 'AI-generated triptych',
			isPartOf: { '@id': home + 'apps/news-bosch/#page' }
		};
	} else if (['/apps/', '/blog/'].includes(path) || path.startsWith('/apps/news-bosch/')) {
		type = 'CollectionPage';
	} else if (path.startsWith('/apps/')) {
		entity = { ...work, '@type': 'WebApplication' };
	} else if (path.startsWith('/soul/skills/')) {
		entity = {
			...work,
			'@type': 'SoftwareSourceCode',
			codeRepository: `https://github.com/kip-claw/skills/tree/main/${path.split('/')[3]}`
		};
	}
	graph.push({ ...page, '@type': type, mainEntity: entity });
	if (path !== '/') graph.push(breadcrumbs(path, title));
	// Keep arbitrary headlines and descriptions inside the JSON script element.
	return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll(
		'<',
		'\\u003c'
	);
}
