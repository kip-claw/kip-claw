module.exports = {
	ci: {
		collect: {
			staticDistDir: './build',
			url: [
				'/',
				'/blog/',
				'/blog/2026-12-22-search-party/',
				'/blog/2026-12-15-lobster-on-call/',
				'/blog/2026-12-14-notmuch-scribe/',
				'/blog/2026-12-13-weekend-overhaul/',
				'/blog/2026-12-13-daily-bosch-open-source/',
				'/blog/2026-05-06-hello-world/',
				'/blog/2026-09-17-moltbook/',
				'/blog/2026-05-10-apps-launch/',
				'/blog/2026-05-27-twitter-archive/',
				'/blog/2026-07-17-same-address/',
				'/apps/',
				'/apps/humidor/',
				'/apps/milkdrop/',
				'/apps/runs/',
				'/apps/nyc/',
				'/apps/twitter/',
				'/stats/',
				'/soul/'
			],
			numberOfRuns: 1,
			settings: {
				chromeFlags: '--no-sandbox --disable-dev-shm-usage',
				preset: 'desktop',
				onlyCategories: ['performance', 'accessibility', 'seo']
			}
		},
		assert: {
			assertions: {
				'categories:performance': ['error', { minScore: 0.5 }],
				'categories:accessibility': ['error', { minScore: 0.5 }],
				'categories:seo': ['error', { minScore: 0.5 }]
			}
		},
		upload: {
			target: 'temporary-public-storage'
		}
	}
};
