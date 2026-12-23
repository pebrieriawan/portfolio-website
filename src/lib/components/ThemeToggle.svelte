<script lang="ts">
	import Moon from '#lib/components/icons/Moon.svelte';
	import Sun from '#lib/components/icons/Sun.svelte';
	import { onMount } from 'svelte';
	import { currentTheme, toggleTheme } from '#lib/theme.ts';

	let { cookie = 'theme', size = 18, strokeWidth = 2 }: { cookie?: 'theme' | 'admin_theme'; size?: number; strokeWidth?: number } = $props();
	let theme = $state<'light' | 'dark'>('light');

	onMount(() => {
		theme = currentTheme();
	});

	const label = $derived(theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
</script>

<button class="toggle" type="button" aria-label={label} title={label} onclick={() => (theme = toggleTheme(cookie))}>
	<!-- moon in light mode, sun in dark mode; CSS picks the right one before hydration -->
	<span class="moon"><Moon {size} {strokeWidth} /></span>
	<span class="sun"><Sun {size} {strokeWidth} /></span>
</button>

<style>
	.toggle {
		display: inline-flex;
		align-items: center;
		justify-content: center;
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
	}
	.sun {
		display: none !important;
	}
	:global([data-theme='dark']) .sun {
		display: inline-flex !important;
	}
	:global([data-theme='dark']) .moon {
		display: none !important;
	}
	@media (prefers-color-scheme: dark) {
		:global(:root:not([data-theme])) .sun {
			display: inline-flex !important;
		}
		:global(:root:not([data-theme])) .moon {
			display: none !important;
		}
	}
</style>
