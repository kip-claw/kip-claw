import { building } from '$app/environment';
import { error } from '@sveltejs/kit';
import type { EntryGenerator, PageLoad } from './$types';
import { fetchPublishedSkillMarkdown, parseFrontmatter } from '$lib/skillsRepo';
import type { PublishedSkill } from '$lib/skillsRepo';
import publishedSkills from '$lib/publishedSkills.json';

export const prerender = true;

export const entries: EntryGenerator = async () => {
	return (publishedSkills as PublishedSkill[]).map((skill) => ({ slug: skill.slug }));
};

// Prerender visits skills serially. Fetch the next small batch together, never cache across builds or in dev.
const pending = new Map<string, Promise<string | null>>();
function loadMarkdown(slug: string) {
	if (!building) return fetchPublishedSkillMarkdown(slug);
	const index = publishedSkills.findIndex((skill) => skill.slug === slug);
	if (index < 0) throw error(404, 'Skill not found');
	if (!pending.has(slug)) {
		for (const skill of publishedSkills.slice(index, index + 4)) {
			if (!pending.has(skill.slug))
				pending.set(
					skill.slug,
					fetchPublishedSkillMarkdown(skill.slug).catch(() => null)
				);
		}
	}
	return pending.get(slug)!;
}

export const load: PageLoad = async ({ params }) => {
	const slug = params.slug;

	try {
		const markdown = await loadMarkdown(slug);
		if (markdown === null) throw error(404, 'Skill not found');
		const { metadata, content } = parseFrontmatter(markdown);
		// Skills commonly link to companion files such as AGENTS.md. Those
		// relative links belong to the source repository, not to this site's
		// /soul/skills/:slug/ route. Resolve them externally so SvelteKit's
		// prerender crawler does not mistake them for local pages.
		const sourceMarkdown = `https://github.com/kip-claw/skills/blob/main/${slug}/`;
		const resolvedContent = content.replace(
			/\]\((?!https?:\/\/|mailto:|#|\/)([^)#]+)(#[^)]*)?\)/g,
			(_match, path: string, hash = '') => `](${sourceMarkdown}${path}${hash})`
		);
		return { slug, markdown: resolvedContent, metadata };
	} catch {
		throw error(404, 'Skill not found');
	}
};
