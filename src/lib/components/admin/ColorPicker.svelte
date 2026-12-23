<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import Eyedropper from '#lib/components/icons/Eyedropper.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import { HEX, hexToHsv, hsvToHex } from '#lib/accent.ts';

	let {
		anchor,
		value,
		onapply,
		oncancel
	}: {
		/** The swatch the popover opens under. */
		anchor: HTMLElement;
		value: string;
		onapply: (hex: string) => void;
		oncancel: () => void;
	} = $props();

	const [h0, s0, v0] = untrack(() => hexToHsv(value));
	let hue = $state(h0);
	let sat = $state(s0);
	let val = $state(v0);
	let hexText = $state(untrack(() => value.toUpperCase()));
	let hexError = $state(false);

	const hex = $derived(hsvToHex(hue, sat, val));
	const canPick = typeof window !== 'undefined' && 'EyeDropper' in window;

	let panel: HTMLDivElement;
	let field: HTMLDivElement;
	let pos = $state({ x: 0, y: 0 });

	function place() {
		const box = anchor.getBoundingClientRect();
		const width = panel?.offsetWidth ?? 280;
		const height = panel?.offsetHeight ?? 340;
		let x = box.left;
		let y = box.bottom + 8;
		if (x + width > innerWidth - 8) x = innerWidth - width - 8;
		if (y + height > innerHeight - 8) y = Math.max(8, box.top - height - 8);
		pos = { x: Math.max(8, x), y };
	}

	function setFromHsv() {
		hexText = hex.toUpperCase();
		hexError = false;
	}

	// Saturation and brightness field
	function pickAt(event: PointerEvent) {
		const box = field.getBoundingClientRect();
		sat = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width));
		val = 1 - Math.min(1, Math.max(0, (event.clientY - box.top) / box.height));
		setFromHsv();
	}
	function onFieldDown(event: PointerEvent) {
		field.setPointerCapture(event.pointerId);
		field.focus();
		pickAt(event);
	}
	function onFieldMove(event: PointerEvent) {
		if (field.hasPointerCapture(event.pointerId)) pickAt(event);
	}
	function onFieldKey(event: KeyboardEvent) {
		const step = event.shiftKey ? 0.1 : 0.01;
		const moves: Record<string, [number, number]> = {
			ArrowLeft: [-step, 0],
			ArrowRight: [step, 0],
			ArrowUp: [0, step],
			ArrowDown: [0, -step]
		};
		const move = moves[event.key];
		if (!move) return;
		event.preventDefault();
		sat = Math.min(1, Math.max(0, sat + move[0]));
		val = Math.min(1, Math.max(0, val + move[1]));
		setFromHsv();
	}

	function onHexInput() {
		let t = hexText.trim();
		if (!t.startsWith('#')) t = '#' + t;
		if (HEX.test(t)) {
			[hue, sat, val] = hexToHsv(t.toLowerCase());
			hexError = false;
		} else {
			hexError = true;
		}
	}

	async function eyedrop() {
		try {
			// @ts-expect-error EyeDropper is not in every TypeScript DOM library yet.
			const { sRGBHex } = await new window.EyeDropper().open();
			if (HEX.test(sRGBHex)) {
				[hue, sat, val] = hexToHsv(sRGBHex.toLowerCase());
				setFromHsv();
			}
		} catch {
			// The person closed the eyedropper without picking.
		}
	}

	function apply() {
		onHexInput();
		if (!hexError) onapply(hex);
	}

	function portal(node: HTMLElement) {
		document.body.appendChild(node);
		return { destroy: () => node.remove() };
	}

	onMount(() => {
		place();
		field.focus();
		const onKey = (e: KeyboardEvent) => {
			if (e.key === 'Escape') {
				e.stopPropagation();
				oncancel();
			}
		};
		const onDown = (e: PointerEvent) => {
			const t = e.target as Node;
			if (!panel.contains(t) && !anchor.contains(t)) oncancel();
		};
		addEventListener('keydown', onKey, true);
		addEventListener('pointerdown', onDown, true);
		addEventListener('resize', place);
		addEventListener('scroll', place, true);
		return () => {
			removeEventListener('keydown', onKey, true);
			removeEventListener('pointerdown', onDown, true);
			removeEventListener('resize', place);
			removeEventListener('scroll', place, true);
			anchor.focus();
		};
	});
</script>

<div
	use:portal
	bind:this={panel}
	class="picker"
	role="dialog"
	aria-label="Custom color"
	style:left="{pos.x}px"
	style:top="{pos.y}px"
>
	<span class="t-small-medium">Custom color</span>

	<div
		bind:this={field}
		class="field"
		style:--hue={hue}
		role="slider"
		tabindex="0"
		aria-label="Saturation and brightness"
		aria-valuemin={0}
		aria-valuemax={100}
		aria-valuenow={Math.round(sat * 100)}
		aria-valuetext="Saturation {Math.round(sat * 100)}%, brightness {Math.round(val * 100)}%"
		onpointerdown={onFieldDown}
		onpointermove={onFieldMove}
		onkeydown={onFieldKey}
	>
		<span class="thumb" style:left="{sat * 100}%" style:top="{(1 - val) * 100}%" style:background={hex}></span>
	</div>

	<input
		class="hue"
		type="range"
		min="0"
		max="359"
		step="1"
		aria-label="Hue"
		bind:value={hue}
		oninput={setFromHsv}
		style:--thumb="hsl({hue} 100% 50%)"
	/>

	<div class="hex-row">
		<label class="hex" class:invalid={hexError}>
			<span class="dot" style:background={hexError ? 'transparent' : hex}></span>
			<span class="sr-only">HEX color</span>
			<input
				bind:value={hexText}
				oninput={onHexInput}
				onkeydown={(e) => e.key === 'Enter' && (e.preventDefault(), apply())}
				maxlength="7"
				spellcheck="false"
				autocomplete="off"
				aria-invalid={hexError}
			/>
		</label>
		{#if canPick}
			<button
				type="button"
				class="eyedrop"
				aria-label="Pick a color from the screen"
				title="Pick a color from the screen"
				onclick={eyedrop}
			>
				<Eyedropper size={16} />
			</button>
		{/if}
	</div>
	{#if hexError}<span class="t-caption error">Use a HEX color like #0D9488.</span>{/if}

	<div class="actions">
		<Button onclick={oncancel}>Cancel</Button>
		<Button variant="primary" onclick={apply} disabled={hexError}>Apply</Button>
	</div>
</div>

<style>
	.picker {
		position: fixed;
		z-index: 110;
		display: flex;
		flex-direction: column;
		gap: 12px;
		width: 280px;
		padding: 16px;
		border: 1px solid var(--border-default);
		border-radius: 12px;
		background: var(--bg-surface);
		color: var(--text-primary);
		box-shadow: 0 8px 24px rgb(0 0 0 / 0.14);
		animation: pop 0.15s var(--ease-out, ease-out);
	}
	@keyframes pop {
		from {
			opacity: 0;
			transform: translateY(-4px);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.picker {
			animation: none;
		}
	}
	.field {
		position: relative;
		height: 168px;
		border-radius: 8px;
		background:
			linear-gradient(to top, #000, transparent),
			linear-gradient(to right, #fff, hsl(var(--hue) 100% 50%));
		cursor: crosshair;
		touch-action: none;
	}
	.field:focus-visible {
		outline: 2px solid var(--text-primary);
		outline-offset: 2px;
	}
	.thumb {
		position: absolute;
		width: 16px;
		height: 16px;
		border: 2px solid #fff;
		border-radius: 50%;
		box-shadow: 0 0 0 1px rgb(0 0 0 / 0.3);
		transform: translate(-50%, -50%);
		pointer-events: none;
	}
	.hue {
		appearance: none;
		width: 100%;
		height: 12px;
		margin: 0;
		border-radius: 6px;
		background: linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00);
		cursor: pointer;
	}
	.hue::-webkit-slider-thumb {
		appearance: none;
		width: 16px;
		height: 16px;
		border: 2px solid #fff;
		border-radius: 50%;
		background: var(--thumb);
		box-shadow: 0 0 0 1px rgb(0 0 0 / 0.3);
	}
	.hue::-moz-range-thumb {
		width: 12px;
		height: 12px;
		border: 2px solid #fff;
		border-radius: 50%;
		background: var(--thumb);
		box-shadow: 0 0 0 1px rgb(0 0 0 / 0.3);
	}
	.hue:focus-visible {
		outline: 2px solid var(--text-primary);
		outline-offset: 3px;
	}
	.hex-row {
		display: flex;
		gap: 8px;
	}
	.hex {
		display: flex;
		flex: 1;
		align-items: center;
		gap: 8px;
		height: 36px;
		padding: 0 10px;
		border: 1px solid var(--border-default);
		border-radius: 8px;
		background: var(--bg-surface);
	}
	.hex:focus-within {
		border-color: var(--text-primary);
	}
	.hex.invalid {
		border-color: var(--danger-text);
	}
	.hex input {
		flex: 1;
		min-width: 0;
		border: 0;
		background: none;
		color: inherit;
		font: inherit;
		font-size: 13px;
		text-transform: uppercase;
		outline: none;
	}
	.dot {
		flex: none;
		width: 16px;
		height: 16px;
		border: 1px solid var(--border-default);
		border-radius: 50%;
	}
	/* Matches the Figma eyedropper button: 36px square, surface fill, thin border. */
	.eyedrop {
		display: flex;
		flex: none;
		align-items: center;
		justify-content: center;
		width: 36px;
		height: 36px;
		padding: 0;
		border: 1px solid var(--border-default);
		border-radius: 8px;
		background: var(--bg-surface);
		color: var(--text-primary);
		cursor: pointer;
		transition: border-color 0.15s ease;
	}
	.eyedrop:hover {
		border-color: var(--border-strong);
	}
	.eyedrop:focus-visible {
		outline: 2px solid var(--text-primary);
		outline-offset: 2px;
	}
	.error {
		margin-top: -4px;
		color: var(--danger-text);
	}
	.actions {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 8px;
	}
	.actions :global(.btn) {
		justify-content: center;
	}
</style>
