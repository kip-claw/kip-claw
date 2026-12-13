import { json } from '@sveltejs/kit';

export const prerender = true;

const listings = import.meta.glob<{ header: { title: string; deck: string } }>(
	'../apps/*/copy.yaml',
	{
		eager: true,
		import: 'default'
	}
);

export function GET() {
	const apps = Object.entries(listings)
		.map(([path, { header }]) => {
			const slug = path.split('/')[2];
			return {
				slug,
				title: header.title,
				description: header.deck,
				url: `https://kip.computer/apps/${slug}/`
			};
		})
		.sort((a, b) => a.title.localeCompare(b.title));
	return json({ apps });
}
