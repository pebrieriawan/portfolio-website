import adapter from '@sveltejs/adapter-node';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			// Runs as a plain Node.js server (see README for hosting options).
			adapter: adapter()
		})
	],
	build: {
		// Keep fonts as separate files: the browser only downloads the subsets a page uses.
		assetsInlineLimit: (file) => (/\.woff2?$/.test(file) ? false : undefined)
	}
});
