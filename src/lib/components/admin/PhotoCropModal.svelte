<script lang="ts">
	import { onMount } from 'svelte';
	import ZoomIn from '@lucide/svelte/icons/zoom-in';
	import ZoomOut from '@lucide/svelte/icons/zoom-out';
	import Modal from '#lib/components/ui/Modal.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import { formatSize } from '#lib/format.ts';

	interface Props {
		file: File;
		saving?: boolean;
		onchoose: () => void;
		onsave: (blob: Blob) => void;
		onclose: () => void;
	}
	let { file, saving = false, onchoose, onsave, onclose }: Props = $props();

	const VIEW = 240; // crop circle size on screen
	const OUT = 512; // saved photo size

	let img = $state<HTMLImageElement | null>(null);
	let url = $state('');
	let zoom = $state(1);
	let x = $state(0);
	let y = $state(0);
	let drag: { px: number; py: number; x: number; y: number } | null = null;

	const base = $derived(img ? VIEW / Math.min(img.naturalWidth, img.naturalHeight) : 1);
	const w = $derived(img ? img.naturalWidth * base * zoom : VIEW);
	const h = $derived(img ? img.naturalHeight * base * zoom : VIEW);

	function clamp() {
		const mx = (w - VIEW) / 2;
		const my = (h - VIEW) / 2;
		x = Math.max(-mx, Math.min(mx, x));
		y = Math.max(-my, Math.min(my, y));
	}

	$effect(() => {
		const u = URL.createObjectURL(file);
		url = u;
		const el = new Image();
		el.onload = () => {
			img = el;
			zoom = 1;
			x = 0;
			y = 0;
		};
		el.src = u;
		return () => URL.revokeObjectURL(u);
	});

	$effect(() => {
		void zoom;
		clamp();
	});

	function down(e: PointerEvent) {
		(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
		drag = { px: e.clientX, py: e.clientY, x, y };
	}
	function move(e: PointerEvent) {
		if (!drag) return;
		x = drag.x + (e.clientX - drag.px);
		y = drag.y + (e.clientY - drag.py);
		clamp();
	}
	function wheel(e: WheelEvent) {
		e.preventDefault();
		zoom = Math.max(1, Math.min(3, zoom - e.deltaY * 0.002));
	}
	function key(e: KeyboardEvent) {
		const step = e.shiftKey ? 20 : 5;
		if (e.key === 'ArrowLeft') x += step;
		else if (e.key === 'ArrowRight') x -= step;
		else if (e.key === 'ArrowUp') y += step;
		else if (e.key === 'ArrowDown') y -= step;
		else return;
		e.preventDefault();
		clamp();
	}

	function save() {
		if (!img) return;
		const canvas = document.createElement('canvas');
		canvas.width = OUT;
		canvas.height = OUT;
		const ctx = canvas.getContext('2d')!;
		const k = OUT / VIEW;
		ctx.imageSmoothingQuality = 'high';
		ctx.drawImage(img, (VIEW / 2 - w / 2 + x) * k, (VIEW / 2 - h / 2 + y) * k, w * k, h * k);
		const type = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
		canvas.toBlob((blob) => blob && onsave(blob), type, 0.9);
	}

	onMount(() => () => (drag = null));
</script>

<Modal title="Adjust your photo" description="Drag to move the photo and use the slider to zoom." {onclose}>
	<div class="stage">
		<div
			class="crop"
			style:width="{VIEW}px"
			style:height="{VIEW}px"
			role="slider"
			tabindex="0"
			aria-label="Photo position. Use the arrow keys to move it."
			aria-valuenow={Math.round(zoom * 100)}
			onpointerdown={down}
			onpointermove={move}
			onpointerup={() => (drag = null)}
			onpointercancel={() => (drag = null)}
			onwheel={wheel}
			onkeydown={key}
		>
			{#if img}
				<img
					src={url}
					alt=""
					draggable="false"
					style:width="{w}px"
					style:height="{h}px"
					style:transform="translate({x}px, {y}px)"
				/>
			{/if}
			<div class="mask" aria-hidden="true"></div>
		</div>
	</div>

	<div class="file">
		<div class="meta">
			<span class="name">{file.name}</span>
			<span class="t-caption muted">{formatSize(file.size)}</span>
		</div>
		<Button size="sm" onclick={onchoose}>Choose another</Button>
	</div>

	<label class="zoom">
		<span class="t-small-medium">Zoom</span>
		<span class="slider">
			<ZoomOut size={16} strokeWidth={2.4} />
			<input type="range" min="1" max="3" step="0.01" bind:value={zoom} />
			<ZoomIn size={16} strokeWidth={2.4} />
		</span>
	</label>

	{#snippet footer()}
		<Button onclick={onclose}>Cancel</Button>
		<Button variant="primary" loading={saving} onclick={save}>{saving ? 'Saving...' : 'Save photo'}</Button>
	{/snippet}
</Modal>

<style>
	.stage {
		display: flex;
		justify-content: center;
		padding: 12px 0;
		border-radius: 10px;
		background: var(--bg-subtle);
	}
	.crop {
		position: relative;
		overflow: hidden;
		border-radius: 8px;
		cursor: grab;
		touch-action: none;
		display: grid;
		place-items: center;
	}
	.crop:active {
		cursor: grabbing;
	}
	.crop img {
		position: absolute;
		left: 50%;
		top: 50%;
		max-width: none;
		user-select: none;
		pointer-events: none;
		translate: -50% -50%;
	}
	.mask {
		position: absolute;
		inset: 0;
		border-radius: 50%;
		box-shadow:
			0 0 0 999px rgba(0, 0, 0, 0.45),
			inset 0 0 0 2px rgba(255, 255, 255, 0.9);
		pointer-events: none;
	}
	.file {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
	}
	.meta {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.name {
		font-size: 13px;
		font-weight: 500;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.zoom {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}
	.slider {
		display: flex;
		align-items: center;
		gap: 10px;
		color: var(--text-muted);
	}
	input[type='range'] {
		flex: 1;
		accent-color: var(--accent);
	}
</style>
