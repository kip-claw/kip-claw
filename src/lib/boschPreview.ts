import type { NewsBoschEntry } from './newsBosch';

declare const __BOSCH_PREVIEWS__: string[];
const previews = new Set(__BOSCH_PREVIEWS__);

export function previewImage(entry: NewsBoschEntry): string {
	const file = `${entry.date}.webp`;
	return previews.has(file) ? `/images/news-bosch/previews/${file}` : entry.image;
}
