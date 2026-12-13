import { json } from '@sveltejs/kit';
import publishedSkills from '$lib/publishedSkills.json';

export const prerender = true;

export function GET() {
	const skills = publishedSkills.map(({ slug, title, description, tag }) => ({
		slug,
		title,
		description: description || 'No description provided in frontmatter.',
		tag: tag || 'Other',
		url: `https://kip.computer/soul/skills/${slug}/`
	}));
	return json({ skills });
}
