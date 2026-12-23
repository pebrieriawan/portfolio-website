<script lang="ts" module>
	// Shared by every switch on the page, so the one in the phone menu and the one in the
	// header always say the same.
	let theme = $state<'light' | 'dark'>('light');
</script>

<script lang="ts">
	import Moon from '#lib/components/icons/Moon.svelte';
	import Sun from '#lib/components/icons/Sun.svelte';
	import { onMount } from 'svelte';
	import { currentTheme, toggleTheme } from '#lib/theme.ts';

	interface Props {
		cookie?: 'theme' | 'admin_theme';
		size?: number;
		strokeWidth?: number;
		/** The browser's own hint. Off where a Tooltip already shows one. */
		hint?: boolean;
	}
	let { cookie = 'theme', size = 18, strokeWidth = 2, hint = true }: Props = $props();

	onMount(() => {
		theme = currentTheme();
	});

	const label = $derived(theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
</script>

<button class="toggle" type="button" aria-label={label} title={hint ? label : undefined} onclick={() => (theme = toggleTheme(cookie))}>
	<!-- Both icons are there and CSS shows one, so it's right before the scripts load. -->
	<span class="moon"><Moon {size} {strokeWidth} /></span>
	<span class="sun"><Sun {size} {strokeWidth} /></span>
</button>

<style>
	.toggle {
		display: inline-grid;
		place-content: center;
		width: 36px;
		height: 36px;
		border-radius: 8px;
		color: var(--text-primary);
		transition:
			background-color 0.15s ease,
			color 0.15s ease;
	}
	.toggle:hover {
		background: var(--bg-subtle);
		color: var(--text-primary);
	}
	.toggle span {
		display: inline-flex;
		grid-area: 1 / 1;
	}
	/* The icon that isn't showing is turned, smaller and see-through. */
	.sun {
		opacity: 0;
		transform: rotate(60deg) scale(0.6);
	}
	:global([data-theme='dark']) .sun {
		opacity: 1;
		transform: none;
	}
	:global([data-theme='dark']) .moon {
		opacity: 0;
		transform: rotate(60deg) scale(0.6);
	}
	@media (prefers-color-scheme: dark) {
		:global(:root:not([data-theme])) .sun {
			opacity: 1;
			transform: none;
		}
		:global(:root:not([data-theme])) .moon {
			opacity: 0;
			transform: rotate(60deg) scale(0.6);
		}
	}
	/* Moves only while the theme switches, so the right icon is there at once on page load. */
	:global(:root.theme-switching) .toggle span {
		transition:
			opacity 0.4s var(--ease-out),
			transform 0.4s var(--ease-out);
	}
</style>
