<script lang="ts">
	import Trash from '#lib/components/icons/Trash.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import Modal from '#lib/components/ui/Modal.svelte';

	interface Props {
		title: string;
		/** What changes on the site afterwards. */
		description: string;
		/** The word on the red button. */
		action?: string;
		/** Leaves out the trash icon, when nothing is deleted. */
		plain?: boolean;
		onremove: () => void;
		onclose: () => void;
	}
	let { title, description, action = 'Remove', plain = false, onremove, onclose }: Props = $props();

	// A second click while the window fades out does nothing.
	let done = false;
	function confirm() {
		if (done) return;
		done = true;
		onremove();
		onclose();
	}
</script>

<!-- Asks once before something is removed for good. -->
<Modal {title} {description} {onclose}>
	{#snippet footer()}
		<Button onclick={onclose}>Cancel</Button>
		<Button variant="danger" onclick={confirm}>{#if !plain}<Trash size={16} />{/if} {action}</Button>
	{/snippet}
</Modal>
