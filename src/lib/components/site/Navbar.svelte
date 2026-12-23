<script lang="ts">
	import Menu from '#lib/components/icons/Menu.svelte';
	import Logo from '#lib/components/Logo.svelte';
	import ThemeToggle from '#lib/components/ThemeToggle.svelte';
	import MobileMenu from './MobileMenu.svelte';
	import { navLinks } from './nav.ts';
	import type { Settings, SocialLink } from '#lib/types.ts';

	interface Props {
		settings: Settings;
		socialLinks: (SocialLink & { iconSvg: string | null })[];
		/** Which sections have something to show. */
		filled: { techStack: boolean; projects: boolean };
	}
	let { settings, socialLinks, filled }: Props = $props();

	let menuOpen = $state(false);
	let scrolled = $state(false);
	const links = $derived(settings.theme.showMenuLinks ? navLinks({
		...settings.sections,
		techStack: settings.sections.techStack && filled.techStack,
		projects: settings.sections.projects && filled.projects,
		contact: settings.sections.contact && !!settings.contact.bookingUrl
	}) : []);
	const hasMenu = $derived(links.length > 0 || (settings.sections.findMe && socialLinks.length > 0));
</script>

<svelte:window onscroll={() => (scrolled = window.scrollY > 4)} />

<header class="nav" class:scrolled>
	{#if settings.theme.showLogo}
		<a href="/" class="brand" aria-label="{settings.profile.fullName}, home">
			<Logo text={settings.site.logoText} />
		</a>
	{/if}

	<div class="right">
		{#if links.length}
			<nav class="links" aria-label="Sections">
				{#each links as link (link.id)}
					<a href="/#{link.id}">{link.label}</a>
				{/each}
			</nav>
		{/if}
		{#if settings.theme.showThemeSwitch}
			<ThemeToggle />
		{/if}
		{#if hasMenu}
			<button class="menu-btn" type="button" aria-label="Open menu" aria-expanded={menuOpen} onclick={() => (menuOpen = true)}>
				<Menu size={18} />
			</button>
		{/if}
	</div>
</header>

{#if menuOpen}
	<MobileMenu {settings} {links} {socialLinks} onclose={() => (menuOpen = false)} />
{/if}

<style>
	.nav {
		position: sticky;
		top: 0;
		z-index: 40;
		display: flex;
		align-items: center;
		justify-content: space-between;
		height: 72px;
		padding: 0 32px;
		background: color-mix(in srgb, var(--bg-page) 88%, transparent);
		backdrop-filter: saturate(1.4) blur(10px);
		-webkit-backdrop-filter: saturate(1.4) blur(10px);
		border-bottom: 1px solid transparent;
		transition: border-color 0.2s ease;
	}
	.nav.scrolled {
		border-bottom-color: var(--border-default);
	}
	.brand {
		display: inline-flex;
		border-radius: 6px;
	}
	.right {
		display: flex;
		align-items: center;
		gap: 28px;
		margin-left: auto;
	}
	.links {
		display: flex;
		align-items: center;
		gap: 28px;
	}
	.links a {
		font-size: 13px;
		line-height: 1.6;
		color: var(--text-secondary);
		transition: color 0.15s ease;
	}
	.links a:hover {
		color: var(--text-primary);
	}
	.menu-btn {
		display: none;
		align-items: center;
		justify-content: center;
		width: 36px;
		height: 36px;
		border-radius: 8px;
		color: var(--text-primary);
	}
	.menu-btn:hover {
		background: var(--bg-subtle);
	}
	@media (max-width: 720px) {
		.nav {
			height: 60px;
			padding: 0 20px;
		}
		.right {
			gap: 8px;
		}
		.links {
			display: none;
		}
		.menu-btn {
			display: inline-flex;
		}
	}
</style>
