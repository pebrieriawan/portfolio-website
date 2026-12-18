<script lang="ts">
	import { fade, fly } from 'svelte/transition';
	import { cubicOut } from 'svelte/easing';
	import X from '#lib/components/icons/X.svelte';
	import ArrowRight from '#lib/components/icons/ArrowRight.svelte';
	import { onMount } from 'svelte';
	import Logo from '#lib/components/Logo.svelte';
	import ThemeToggle from '#lib/components/ThemeToggle.svelte';
	import SocialPill from './SocialPill.svelte';
	import type { Settings, SocialLink } from '#lib/types.ts';

	interface Props {
		settings: Settings;
		links: { id: string; label: string }[];
		socialLinks: (SocialLink & { iconSvg: string | null })[];
		onclose: () => void;
	}
	let { settings, links, socialLinks, onclose }: Props = $props();
	let closeBtn: HTMLButtonElement;

	onMount(() => {
		const prev = document.body.style.overflow;
		document.body.style.overflow = 'hidden';
		closeBtn.focus();
		return () => (document.body.style.overflow = prev);
	});

	function go(e: MouseEvent, id: string) {
		e.preventDefault();
		onclose();
		// Wait for the menu to close so the page can scroll.
		requestAnimationFrame(() => {
			document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
			history.replaceState(history.state, '', `#${id}`);
		});
	}
</script>

<svelte:window onkeydown={(e) => e.key === 'Escape' && onclose()} />

<div class="overlay" role="dialog" aria-modal="true" aria-label="Menu" transition:fade={{ duration: 160 }}>
	<div class="top">
		{#if settings.theme.showLogo}
			<a href="/" onclick={onclose} aria-label="Home"><Logo text={settings.site.logoText} /></a>
		{/if}
		<div class="actions">
			{#if settings.theme.showThemeSwitch}<ThemeToggle />{/if}
			<button bind:this={closeBtn} class="close" type="button" aria-label="Close menu" onclick={onclose}>
				<X size={20} />
			</button>
		</div>
	</div>

	<div class="body" in:fly={{ y: 8, duration: 220, easing: cubicOut }}>
		{#if links.length}
			<nav class="links" aria-label="Sections">
				{#each links as link (link.id)}
					<a href="/#{link.id}" onclick={(e) => go(e, link.id)}>
						<span>{link.label}</span>
						<ArrowRight size={18} />
					</a>
				{/each}
			</nav>
		{/if}

		{#if settings.sections.findMe && socialLinks.length}
			<div class="find">
				<p class="t-label-section muted">Find me on</p>
				<div class="pills">
					{#each socialLinks as link (link.id)}
						<SocialPill {link} />
					{/each}
				</div>
			</div>
		{/if}
	</div>
</div>

<style>
	.overlay {
		position: fixed;
		inset: 0;
		z-index: 60;
		display: flex;
		flex-direction: column;
		background: var(--bg-page);
		overflow-y: auto;
	}
	.top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		height: 64px;
		padding: 0 20px;
		flex: none;
	}
	.actions {
		display: flex;
		align-items: center;
		gap: 4px;
		margin-left: auto;
	}
	.close {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 36px;
		height: 36px;
		border-radius: 8px;
		color: var(--text-primary);
	}
	.close:hover {
		background: var(--bg-subtle);
	}
	.body {
		display: flex;
		flex-direction: column;
		gap: 40px;
		padding: 16px 20px 40px;
	}
	.links {
		display: flex;
		flex-direction: column;
	}
	.links a {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 18px 0;
		border-bottom: 1px solid var(--border-default);
		font-size: 20px;
		font-weight: 500;
		line-height: 1.4;
		color: var(--text-primary);
	}
	.links a :global(svg) {
		color: var(--text-muted);
		transition: transform 0.15s ease;
	}
	.links a:hover :global(svg) {
		transform: translateX(3px);
		color: var(--text-primary);
	}
	.find {
		display: flex;
		flex-direction: column;
		gap: 14px;
	}
	.pills {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}
</style>
