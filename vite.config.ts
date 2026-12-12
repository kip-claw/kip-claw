import { globSync } from 'node:fs';
import yaml from '@rollup/plugin-yaml';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [yaml(), sveltekit()],
	build: { reportCompressedSize: false },
	// New editions can publish before the next offline preview batch.
	define: {
		__BOSCH_PREVIEWS__: JSON.stringify(
			globSync('*.webp', { cwd: 'static/images/news-bosch/previews' })
		)
	}
});
