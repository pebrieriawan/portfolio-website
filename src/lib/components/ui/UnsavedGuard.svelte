<script lang="ts">
	import { beforeNavigate, goto } from '$app/navigation';
	import Button from './Button.svelte';
	import Modal from './Modal.svelte';

	// Asks before leaving a page with changes that aren't saved yet.
	let { dirty }: { dirty: boolean } = $props();
	let pending = $state<string | null>(null);
	let leaving = false;

	beforeNavigate((nav) => {
		if (!dirty || leaving) return;
		if (nav.type === 'leave') {
			nav.cancel(); // browser shows its own prompt
			return;
		}
		if (nav.to?.url) {
			nav.cancel();
			pending = nav.to.url.href;
		}
	});

	async function leave() {
		const target = pending;
		pending = null;
		if (!target) return;
		leaving = true;
		await goto(target);
		leaving = false;
	}
</script>

{#if pending}
	<Modal title="Unsaved changes" description="You have changes that aren't saved yet." onclose={() => (pending = null)}>
		{#snippet footer()}
			<Button onclick={leave}>Leave</Button>
			<Button variant="primary" onclick={() => (pending = null)} data-autofocus>Stay</Button>
		{/snippet}
	</Modal>
{/if}
