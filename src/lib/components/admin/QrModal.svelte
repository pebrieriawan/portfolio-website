<script lang="ts">
	import { onMount } from 'svelte';
	import Download from '#lib/components/icons/Download.svelte';
	import Modal from '#lib/components/ui/Modal.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import Spinner from '#lib/components/ui/Spinner.svelte';
	import { toast } from '#lib/toast.svelte.ts';

	interface Props {
		url: string;
		label: string;
		file: string;
		onclose: () => void;
	}
	let { url, label, file, onclose }: Props = $props();

	let src = $state<string | null>(null);

	onMount(async () => {
		try {
			const QR = await import('qrcode');
			src = await QR.toDataURL(url, {
				width: 640,
				margin: 2,
				errorCorrectionLevel: 'M',
				color: { dark: '#18181b', light: '#ffffff' }
			});
		} catch {
			toast('Could not make the QR code. Try again.', 'error');
			onclose();
		}
	});
</script>

<Modal title="QR code" description="Scan it to open {label}." width={360} {onclose}>
	<div class="qr">
		{#if src}
			<img {src} alt="QR code for {label}" width="200" height="200" />
		{:else}
			<Spinner />
		{/if}
	</div>

	{#snippet footer()}
		<Button onclick={onclose}>Close</Button>
		<Button variant="primary" href={src ?? undefined} download={file} aria-disabled={!src}>
			<Download size={16} /> Download PNG
		</Button>
	{/snippet}
</Modal>

<style>
	.qr {
		display: grid;
		place-items: center;
		height: 216px;
		border-radius: 10px;
		background: #fff;
		border: 1px solid var(--border-default);
	}
	img {
		display: block;
		width: 200px;
		height: 200px;
		image-rendering: pixelated;
	}
</style>
