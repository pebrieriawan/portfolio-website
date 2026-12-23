<script lang="ts">
	import { onMount } from 'svelte';
	import Upload from '#lib/components/icons/Upload.svelte';
	import Modal from '#lib/components/ui/Modal.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import { formatSize } from '#lib/format.ts';

	interface Props {
		file: File;
		saving?: boolean;
		/** Why the photo was turned down, shown under the file. */
		error?: string | null;
		onchoose: () => void;
		onsave: (blob: Blob) => void;
		onclose: () => void;
	}
	let { file, saving = false, error = null, onchoose, onsave, onclose }: Props = $props();

	/** Size of the circle on screen, and of the saved photo, in pixels. */
	const VIEW = 180;
	const OUT = 512;

	let img = $state<HTMLImageElement | null>(null);
	let broken = $state(false);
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
			broken = false;
			img = el;
			zoom = 1;
			x = 0;
			y = 0;
		};
		el.onerror = () => {
			broken = true;
			img = null;
		};
		el.src = u;
		return () => {
			// Another photo was chosen, so this one no longer counts.
			el.onload = el.onerror = null;
			URL.revokeObjectURL(u);
		};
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
		// A JPG can't be see-through, so the others stay PNG.
		const type = file.type === 'image/jpeg' ? 'image/jpeg' : 'image/png';
		canvas.toBlob((blob) => blob && onsave(blob), type, 0.9);
	}

	onMount(() => () => (drag = null));

	/** A long file name is cut in the middle, so its end (like .jpg) still shows. */
	function middle(name: string, max = 18) {
		if (name.length <= max) return name;
		const tail = Math.min(10, Math.floor(max / 3));
		return `${name.slice(0, max - tail - 1)}…${name.slice(-tail)}`;
	}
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
		<span class="name t-small secondary" title={file.name}>{middle(file.name)}, {formatSize(file.size)}</span>
		<Button variant="ghost" onclick={onchoose}><Upload size={16} /> Change</Button>
	</div>
	{#if error || broken}
		<p class="error t-caption" role="alert">{error ?? "This photo can't be opened. Choose another one."}</p>
	{/if}

	<label class="zoom">
		<span class="t-small-medium">Zoom</span>
		<input type="range" min="1" max="3" step="0.01" bind:value={zoom} style:--fill="{((zoom - 1) / 2) * 100}%" />
	</label>

	{#snippet footer()}
		<Button onclick={onclose}>Cancel</Button>
		<Button variant="primary" loading={saving} disabled={broken} onclick={save}>{saving ? 'Saving...' : 'Save photo'}</Button>
	{/snippet}
</Modal>

<style>
	.stage {
		display: grid;
		place-items: center;
		height: 240px;
		border-radius: 8px;
		background: var(--bg-subtle);
		overflow: hidden;
	}
	.crop {
		position: relative;
		border-radius: 50%;
		background: var(--bg-surface);
		cursor: grab;
		touch-action: none;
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
	/* What falls outside the circle shows faded, so you can see what gets cut off. */
	.mask {
		position: absolute;
		inset: 0;
		border-radius: 50%;
		border: 2px dashed var(--accent);
		box-shadow: 0 0 0 999px color-mix(in srgb, var(--bg-subtle) 78%, transparent);
		pointer-events: none;
	}
	.file {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
		min-width: 0;
	}
	.file :global(.btn) {
		flex: none;
	}
	.name {
		min-width: 0;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.error {
		margin: 0;
		color: var(--danger-text);
	}
	.zoom {
		display: flex;
		flex-direction: column;
		gap: 10px;
	}
	input[type='range'] {
		width: 100%;
		height: 16px;
		margin: 0;
		appearance: none;
		background: transparent;
		cursor: pointer;
	}
	input[type='range']::-webkit-slider-runnable-track {
		height: 4px;
		border-radius: 2px;
		background: linear-gradient(to right, var(--accent) var(--fill), var(--border-default) var(--fill));
	}
	input[type='range']::-moz-range-track {
		height: 4px;
		border-radius: 2px;
		background: var(--border-default);
	}
	input[type='range']::-moz-range-progress {
		height: 4px;
		border-radius: 2px;
		background: var(--accent);
	}
	input[type='range']::-webkit-slider-thumb {
		appearance: none;
		width: 16px;
		height: 16px;
		margin-top: -6px;
		border-radius: 50%;
		border: 2px solid var(--accent);
		background: var(--bg-surface);
	}
	input[type='range']::-moz-range-thumb {
		box-sizing: border-box;
		width: 16px;
		height: 16px;
		border-radius: 50%;
		border: 2px solid var(--accent);
		background: var(--bg-surface);
	}
</style>
