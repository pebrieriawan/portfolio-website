<script lang="ts">
	import { afterNavigate, beforeNavigate, goto } from '$app/navigation';
	import Button from './Button.svelte';
	import Modal from './Modal.svelte';

	// Asks before leaving a page with changes that aren't saved yet.
	let { dirty }: { dirty: boolean } = $props();
	let pending = $state<{ href: string; back: number } | null>(null);
	let leaving = false;

	beforeNavigate((nav) => {
		if (!dirty || leaving) return;
		// Without internet there's nowhere to go: the admin says so itself.
		if (!navigator.onLine && !nav.willUnload) return;
		if (nav.type === 'leave') {
			// Closing or reloading the tab: the browser asks in its own window.
			nav.cancel();
			return;
		}
		if (nav.to?.url) {
			nav.cancel();
			pending = { href: nav.to.url.href, back: nav.type === 'popstate' ? nav.delta : 0 };
		}
	});

	async function leave() {
		const target = pending;
		pending = null;
		if (!target) return;
		leaving = true;
		// Back and Forward stay just that, so the next Back doesn't return here.
		if (target.back) history.go(target.back);
		else {
			await goto(target.href);
			leaving = false;
		}
	}
	afterNavigate(() => (leaving = false));
</script>

{#if pending}
	<Modal title="Unsaved changes" description="You have changes that aren't saved yet." onclose={() => (pending = null)}>
		{#snippet footer()}
			<Button onclick={leave}>Leave</Button>
			<Button variant="primary" onclick={() => (pending = null)} data-autofocus>Stay</Button>
		{/snippet}
	</Modal>
{/if}
