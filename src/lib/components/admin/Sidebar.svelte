<script lang="ts">
	import { page } from '$app/state';
	import LayoutDashboard from '#lib/components/icons/LayoutDashboard.svelte';
	import User from '#lib/components/icons/User.svelte';
	import Folder from '#lib/components/icons/Folder.svelte';
	import Code from '#lib/components/icons/Code.svelte';
	import Link from '#lib/components/icons/Link.svelte';
	import Calendar from '#lib/components/icons/Calendar.svelte';
	import Settings from '#lib/components/icons/Settings.svelte';
	import LogOut from '#lib/components/icons/LogOut.svelte';
	import Logo from '#lib/components/Logo.svelte';
	import Avatar from '#lib/components/site/Avatar.svelte';
	import type { Profile } from '#lib/types.ts';

	let {
		profile,
		logoText,
		onsignout,
		onnavigate
	}: { profile: Profile; logoText: string; onsignout: () => void; onnavigate?: () => void } = $props();

	const sections = [
		{
			label: 'General',
			items: [
				{ href: '/admin', label: 'Overview', icon: LayoutDashboard, exact: true },
				{ href: '/admin/profile', label: 'Profile', icon: User }
			]
		},
		{
			label: 'Content',
			items: [
				{ href: '/admin/projects', label: 'Projects', icon: Folder },
				{ href: '/admin/tech-stack', label: 'Tech stack', icon: Code },
				{ href: '/admin/social-links', label: 'Social links', icon: Link },
				{ href: '/admin/get-in-touch', label: 'Get in touch', icon: Calendar }
			]
		},
		{ label: 'Account', items: [{ href: '/admin/settings', label: 'Settings', icon: Settings }] }
	];

	const isActive = (href: string, exact = false) =>
		exact ? page.url.pathname === href : page.url.pathname === href || page.url.pathname.startsWith(href + '/');
</script>

<aside class="sidebar">
	<div class="brand"><Logo text={logoText} size={20} /></div>
	<div class="divider"></div>

	<nav class="nav" aria-label="Admin">
		{#each sections as section, i (section.label)}
			<p class="section" class:first={i === 0}>{section.label}</p>
			{#each section.items as item (item.href)}
				<a
					href={item.href}
					class="item"
					class:active={isActive(item.href, item.exact)}
					aria-current={isActive(item.href, item.exact) ? 'page' : undefined}
					onclick={onnavigate}
				>
					<item.icon size={18} />
					<span>{item.label}</span>
				</a>
			{/each}
		{/each}
		<button type="button" class="item danger" onclick={onsignout}>
			<LogOut size={18} />
			<span>Sign out</span>
		</button>
	</nav>

	<div class="spacer"></div>
	<div class="divider"></div>
	<div class="account">
		<Avatar photoFileId={profile.photoFileId} initials={logoText} size={32} />
		<div class="who">
			<span class="name">{profile.fullName}</span>
			<span class="role">Administrator</span>
		</div>
	</div>
</aside>

<style>
	.sidebar {
		display: flex;
		flex-direction: column;
		gap: 4px;
		width: 240px;
		height: 100%;
		padding: 10px 16px 16px;
		border-right: 1px solid var(--border-default);
		background: var(--bg-surface);
	}
	.brand {
		display: flex;
		align-items: center;
		height: 44px;
		padding-left: 10px;
	}
	.divider {
		flex: none;
		height: 1px;
		background: var(--border-default);
	}
	/* The line under the logo runs edge to edge, level with the top bar. */
	.brand + .divider {
		margin: 5px -16px 0;
	}
	.nav {
		display: flex;
		flex-direction: column;
		gap: 4px;
	}
	.section {
		padding: 16px 10px 6px;
		font-size: 11px;
		font-weight: 500;
		line-height: 14px;
		letter-spacing: 0.66px;
		text-transform: uppercase;
		color: var(--text-muted);
	}
	.section.first {
		padding-top: 12px;
	}
	.item {
		display: flex;
		align-items: center;
		gap: 10px;
		height: 36px;
		padding: 0 10px;
		border-radius: 8px;
		font-size: 13px;
		font-weight: 500;
		line-height: 1.6;
		color: var(--text-secondary);
		text-align: left;
		transition:
			background-color 0.15s ease,
			color 0.15s ease;
	}
	.item:hover {
		background: var(--bg-subtle);
		color: var(--text-primary);
	}
	.item.active {
		background: var(--bg-subtle);
		color: var(--text-primary);
	}
	.item.danger {
		color: var(--danger-text);
	}
	.item.danger:hover {
		background: var(--danger-bg);
		color: var(--danger-text);
	}
	.spacer {
		flex: 1;
	}
	.account {
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 8px;
	}
	.who {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.name {
		font-size: 13px;
		font-weight: 500;
		line-height: 1.6;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.role {
		font-size: 12px;
		line-height: 1.5;
		color: var(--text-muted);
	}
</style>
