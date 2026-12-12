export type PublishedSkill = {
	slug: string;
	title: string;
	description: string;
	tag: string;
	path: string;
	markdownUrl: string;
};

export type SkillMetadata = {
	name?: string;
	description?: string;
	[key: string]: string | undefined;
};

const OWNER = 'kip-claw';
const REPO = 'skills';
const BRANCH = 'main';

async function fetchText(url: string): Promise<string> {
	const response = await fetch(url, {
		headers: {
			Accept: 'text/plain'
		}
	});

	if (!response.ok) {
		throw new Error(`Failed to fetch ${url}: ${response.status}`);
	}

	return response.text();
}

export function parseFrontmatter(markdown: string): { metadata: SkillMetadata; content: string } {
	const frontmatterMatch = markdown.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);

	if (!frontmatterMatch) {
		return { metadata: {}, content: markdown };
	}

	const frontmatterText = frontmatterMatch[1] ?? '';
	const content = frontmatterMatch[2] ?? '';

	const metadata: SkillMetadata = {};
	const lines = frontmatterText.split('\n');
	let currentKey = '';
	let currentValue = '';

	for (const line of lines) {
		if (line.match(/^[a-z_]+:/i)) {
			// New key found
			if (currentKey) {
				metadata[currentKey] = currentValue.trim().replace(/^"|"$/g, '');
			}
			const [key, ...valueParts] = line.split(':');
			currentKey = key.trim();
			currentValue = valueParts.join(':').trim();
		} else if (currentKey && line.trim()) {
			// Continuation of previous value
			currentValue += ' ' + line.trim();
		}
	}

	// Don't forget the last key-value pair
	if (currentKey) {
		metadata[currentKey] = currentValue.trim().replace(/^"|"$/g, '');
	}

	return { metadata, content };
}

export async function fetchPublishedSkillMarkdown(slug: string): Promise<string> {
	const markdownUrl = `https://raw.githubusercontent.com/${OWNER}/${REPO}/${BRANCH}/${slug}/SKILL.md`;
	return fetchText(markdownUrl);
}
