import adapter from '@sveltejs/adapter-node';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		sveltekit({
			compilerOptions: {
				// Runes everywhere, except in libraries. Svelte 6 makes this the default.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			// Runs as a plain Node.js server. See docs/deployment.md.
			adapter: adapter(),
			// Only the site's own scripts run, so a script hidden in some text can't.
			csp: {
				directives: {
					'default-src': ['self'],
					'script-src': ['self'],
					'style-src': ['self', 'unsafe-inline'],
					'img-src': ['self', 'data:', 'blob:'],
					'object-src': ['none'],
					'base-uri': ['self'],
					'form-action': ['self'],
					'frame-ancestors': ['none']
				}
			}
		})
	],
	build: {
		// Keep fonts as separate files: the browser only downloads the subsets a page uses.
		assetsInlineLimit: (file) => (/\.woff2?$/.test(file) ? false : undefined)
	}
});
