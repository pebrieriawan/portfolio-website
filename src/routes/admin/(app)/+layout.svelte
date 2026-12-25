<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { invalidateAll } from '$app/navigation';
	import { api } from '#lib/actions.ts';
	import { fade, fly } from 'svelte/transition';
	import LogOut from '#lib/components/icons/LogOut.svelte';
	import Sidebar from '#lib/components/admin/Sidebar.svelte';
	import Topbar from '#lib/components/admin/Topbar.svelte';
	import Modal from '#lib/components/ui/Modal.svelte';
	import Button from '#lib/components/ui/Button.svelte';

	let { data, children } = $props();

	// Dates and the visits chart use this device's time zone.
	onMount(async () => {
		const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
		if (!tz || tz === data.timeZone) return;
		const res = await api<{ changed: boolean }>('/admin/api/timezone', 'POST', { timeZone: tz });
		if (res.ok && res.data.changed) await invalidateAll();
	});
	let confirmSignOut = $state(false);
	let drawer = $state(false);

	// iPhones zoom in when a small text field gets focus, and stay zoomed. Pinch to zoom still works.
	onMount(() => {
		const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
		if (apple) document.querySelector('meta[name=viewport]')?.setAttribute('content', 'width=device-width, initial-scale=1, maximum-scale=1');
	});

	const crumbsFor: Record<string, string[]> = {
		'/admin/(app)': ['General', 'Overview'],
		'/admin/(app)/profile': ['General', 'Profile'],
		'/admin/(app)/projects': ['Content', 'Projects'],
		'/admin/(app)/projects/new': ['Content', 'Projects', 'Add project'],
		'/admin/(app)/projects/[id]': ['Content', 'Projects', 'Edit project'],
		'/admin/(app)/tech-stack': ['Content', 'Tech stack'],
		'/admin/(app)/social-links': ['Content', 'Social links'],
		'/admin/(app)/get-in-touch': ['Content', 'Get in touch'],
		'/admin/(app)/settings': ['Account', 'Settings']
	};
	const crumbs = $derived(
		(page.status === 404
			? page.route.id === '/admin/(app)/projects/[id]'
				? ['Content', 'Projects', 'Not found']
				: ['General', 'Not found']
			: page.url.searchParams.has('repos')
				? ['Content', 'Projects', 'Review import']
				: (crumbsFor[page.route.id ?? ''] ?? ['Admin'])
		).map((label) => ({
			label,
			href: label === 'Projects' ? '/admin/projects' : undefined
		}))
	);
	const title = $derived(crumbs[crumbs.length - 1].label);
</script>

<svelte:head>
	<title>{title} - Admin</title>
</svelte:head>

<div class="shell">
	<div class="side desktop">
		<Sidebar profile={data.profile} logoText={data.logoText} onsignout={() => (confirmSignOut = true)} />
	</div>

	{#if drawer}
		<div class="drawer-scrim" transition:fade={{ duration: 150 }} onclick={() => (drawer = false)} aria-hidden="true"></div>
		<div class="side drawer" transition:fly={{ x: -280, duration: 220 }}>
			<Sidebar
				profile={data.profile}
				logoText={data.logoText}
				onnavigate={() => (drawer = false)}
				onsignout={() => {
					drawer = false;
					confirmSignOut = true;
				}}
			/>
		</div>
	{/if}

	<div class="main">
		<Topbar {crumbs} onmenu={() => (drawer = true)} />
		<div class="body">
			{@render children()}
		</div>
	</div>
</div>

{#if confirmSignOut}
	<Modal title="Sign out?" description="You will need to sign in again to edit your site." onclose={() => (confirmSignOut = false)}>
		{#snippet footer()}
			<Button onclick={() => (confirmSignOut = false)}>Cancel</Button>
			<form method="POST" action="/admin/logout">
				<Button type="submit" variant="danger"><LogOut size={16} /> Sign out</Button>
			</form>
		{/snippet}
	</Modal>
{/if}

<style>
	.shell {
		display: flex;
		min-height: 100dvh;
		background: var(--bg-page);
	}
	.side.desktop {
		position: sticky;
		top: 0;
		height: 100dvh;
		flex: none;
	}
	.main {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
	}
	.body {
		display: flex;
		flex: 1 0 auto;
		flex-direction: column;
		gap: 24px;
		width: 100%;
		/* Same side padding as the top bar, so both edges line up. */
		padding: 28px 32px 32px;
	}
	.drawer-scrim {
		position: fixed;
		inset: 0;
		z-index: 70;
		background: var(--scrim);
	}
	.side.drawer :global(.sidebar) {
		width: 280px;
	}
	.side.drawer {
		position: fixed;
		inset: 0 auto 0 0;
		z-index: 71;
		box-shadow: var(--shadow-pop);
	}
	@media (max-width: 900px) {
		.side.desktop {
			display: none;
		}
		.body {
			padding: 20px 16px 32px;
			gap: 20px;
		}
	}
</style>
