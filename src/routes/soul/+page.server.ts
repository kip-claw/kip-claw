import { Marked } from 'marked';
import soulMarkdown from './soul.md?raw';
import type { PageServerLoad } from './$types';
import type { PublishedSkill } from '$lib/skillsRepo';
import publishedSkills from '$lib/publishedSkills.json';

export const prerender = true;

export const csr = true;

// Demote the soul markdown's headings by one level so its top "Identity"
// heading is an <h2> that sits beneath the page title, matching the
// Architecture and Skills section headings.
const soulMarked = new Marked({
	renderer: {
		heading({ tokens, depth }) {
			const level = Math.min(depth + 1, 6);
			return `<h${level}>${this.parser.parseInline(tokens)}</h${level}>\n`;
		}
	}
});

export const load: PageServerLoad = async () => {
	return {
		skills: publishedSkills as PublishedSkill[],
		skillsError: '',
		renderedSoul: await soulMarked.parse(soulMarkdown)
	};
};
