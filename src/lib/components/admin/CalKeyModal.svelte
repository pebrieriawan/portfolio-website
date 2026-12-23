<script lang="ts">
	import Button from '#lib/components/ui/Button.svelte';
	import Modal from '#lib/components/ui/Modal.svelte';
	import TextField from '#lib/components/ui/TextField.svelte';

	const KEYS_PAGE = 'https://app.cal.com/settings/developer/api-keys';

	interface Props {
		/** The last characters of the key in use, or null to connect for the first time. */
		current: string | null;
		/** Saves the key. Answers what went wrong, or null. */
		onsave: (key: string) => Promise<string | null>;
		onclose: () => void;
	}
	let { current, onsave, onclose }: Props = $props();

	let key = $state('');
	let error = $state<string | null>(null);
	let saving = $state(false);
	const changing = $derived(current !== null);

	async function submit(e: SubmitEvent) {
		e.preventDefault();
		if (saving) return;
		if (!key.trim()) {
			error = 'Paste your API key.';
			return;
		}
		saving = true;
		error = null;
		error = await onsave(key.trim());
		saving = false;
	}

	/** Stays open while saving, so you see it when something goes wrong. */
	function close() {
		if (!saving) onclose();
	}
</script>

<Modal title={changing ? 'Change API key' : 'Connect Cal.com'} {about} onclose={close}>
	<form id="cal-key-form" onsubmit={submit} novalidate>
		<TextField
			label={changing ? 'New API key' : 'API key'}
			type="password"
			secret="key"
			placeholder="cal_live_..."
			autocomplete="off"
			autocapitalize="off"
			spellcheck="false"
			data-1p-ignore
			data-lpignore="true"
			bind:value={key}
			{error}
			oninput={() => (error = null)}
		/>
	</form>

	{#snippet footer()}
		<Button onclick={onclose} disabled={saving}>Cancel</Button>
		<Button type="submit" form="cal-key-form" variant="primary" loading={saving}>
			{#if changing}{saving ? 'Saving...' : 'Save'}{:else}{saving ? 'Connecting...' : 'Connect'}{/if}
		</Button>
	{/snippet}
</Modal>

{#snippet about()}
	{#if changing}
		The current key ends in {current}.
	{:else}
		<a href={KEYS_PAGE} target="_blank" rel="noopener">Create a key</a> and paste it here.
	{/if}
{/snippet}

<style>
	a {
		color: var(--text-primary);
		text-decoration: underline;
		text-underline-offset: 3px;
	}
</style>
