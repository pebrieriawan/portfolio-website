<script lang="ts">
	import ExternalLink from '#lib/components/icons/ExternalLink.svelte';
	import Menu from '#lib/components/icons/Menu.svelte';
	import ThemeToggle from '#lib/components/ThemeToggle.svelte';
	import Tooltip from '#lib/components/ui/Tooltip.svelte';

	let { crumbs, menuOpen, onmenu }: { crumbs: { label: string; href?: string }[]; menuOpen: boolean; onmenu: () => void } = $props();
	let scrollY = $state(0);
</script>

<svelte:window bind:scrollY />

<header class="topbar" class:scrolled={scrollY > 0}>
	<div class="left">
		<button class="menu" type="button" aria-label="Open menu" aria-haspopup="dialog" aria-expanded={menuOpen} onclick={onmenu}><Menu size={20} /></button>
		<nav aria-label="Breadcrumb">
			<ol class="crumbs">
				{#each crumbs as crumb, i (i)}
					<li class:current={i === crumbs.length - 1}>
						{#if crumb.href && i < crumbs.length - 1}
							<a href={crumb.href}>{crumb.label}</a>
						{:else}
							<span aria-current={i === crumbs.length - 1 ? 'page' : undefined}>{crumb.label}</span>
						{/if}
					</li>
				{/each}
			</ol>
		</nav>
	</div>
	<div class="right">
		<Tooltip text="Switch theme"><ThemeToggle hint={false} cookie="admin_theme" size={20} strokeWidth={1.67} /></Tooltip>
		<Tooltip text="View site">
			<a class="icon-btn" href="/" target="_blank" rel="noopener" aria-label="View site"><ExternalLink size={20} strokeWidth={1.42} /></a>
		</Tooltip>
	</div>
</header>

<style>
	.topbar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		height: 64px;
		padding: 0 32px;
		border-bottom: 1px solid var(--border-default);
		background: var(--bg-surface);
		flex: none;
		/* Stays at the top while the page scrolls under it. */
		position: sticky;
		top: 0;
		z-index: 40;
		transition: box-shadow 0.2s ease;
	}
	.topbar.scrolled {
		box-shadow: 0 4px 12px rgb(0 0 0 / 6%);
	}
	.left,
	.right {
		display: flex;
		align-items: center;
		gap: 8px;
		min-width: 0;
	}
	.crumbs {
		display: flex;
		align-items: center;
		margin: 0;
		padding: 0;
		list-style: none;
		font-size: 13px;
		font-weight: 500;
		line-height: 1.6;
		color: var(--text-muted);
		white-space: nowrap;
		overflow: hidden;
	}
	.crumbs li + li::before {
		content: '/';
		margin: 0 8px;
		color: var(--text-muted);
	}
	.crumbs a:hover {
		color: var(--text-primary);
	}
	.crumbs .current {
		color: var(--text-primary);
	}
	.icon-btn,
	.menu {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 36px;
		height: 36px;
		border-radius: 8px;
		color: var(--text-secondary);
		transition:
			background-color 0.15s ease,
			color 0.15s ease;
	}
	.icon-btn,
	.right :global(.toggle) {
		color: var(--text-secondary);
		border: 1px solid var(--border-default);
		background: var(--bg-surface);
	}
	.icon-btn:hover,
	.right :global(.toggle:hover) {
		border-color: var(--border-strong);
	}
	.icon-btn:hover,
	.menu:hover {
		background: var(--bg-subtle);
		color: var(--text-primary);
	}
	.menu {
		color: var(--text-primary);
		display: none;
		margin-left: -8px;
	}
	@media (max-width: 900px) {
		.topbar {
			padding: 0 16px;
		}
		.menu {
			display: inline-flex;
		}
	}
	/* Long paths drop their first part on phones, so "Projects / Add project" fits. */
	@media (max-width: 760px) {
		.crumbs li:first-child:nth-last-child(n + 3),
		.crumbs li:first-child:nth-last-child(n + 3) + li::before {
			display: none;
		}
	}
</style>
