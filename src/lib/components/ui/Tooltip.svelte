<script lang="ts">
	import type { Snippet } from 'svelte';
	let { text, children, placement = 'bottom' }: { text: string; children: Snippet; placement?: 'bottom' | 'top' } = $props();

	let wrap: HTMLSpanElement;
	let open = $state(false);
	let pos = $state({ x: 0, y: 0, side: 'bottom' as 'bottom' | 'top' });
	let timer: ReturnType<typeof setTimeout> | undefined;

	const GAP = 6;
	const ROOM = 36;

	function show() {
		if (document.body.classList.contains('is-sorting')) return;
		clearTimeout(timer);
		timer = setTimeout(() => {
			const r = wrap.getBoundingClientRect();
			// Flip when there is no room on the preferred side of the screen.
			let side = placement;
			if (side === 'bottom' && r.bottom + ROOM > window.innerHeight) side = 'top';
			else if (side === 'top' && r.top - ROOM < 0) side = 'bottom';
			pos = { x: r.left + r.width / 2, y: side === 'bottom' ? r.bottom + GAP : r.top - GAP, side };
			open = true;
		}, 250);
	}

	function hide() {
		clearTimeout(timer);
		open = false;
	}

	function onfocusin(e: FocusEvent) {
		// Only for keyboard focus, so a tooltip doesn't stay up after a click
		// or when focus comes back from a closed dialog.
		if ((e.target as HTMLElement).matches(':focus-visible')) show();
	}

	// Any scroll, also inside a panel, moves the button away from the tooltip.
	$effect(() => {
		if (!open) return;
		window.addEventListener('scroll', hide, true);
		window.addEventListener('resize', hide);
		return () => {
			window.removeEventListener('scroll', hide, true);
			window.removeEventListener('resize', hide);
		};
	});

	/** Render the tooltip on the page itself, so a card's edge never cuts it off. */
	function portal(node: HTMLElement) {
		document.body.appendChild(node);
		return { destroy: () => node.remove() };
	}
</script>

<span
	class="tip-wrap"
	bind:this={wrap}
	role="presentation"
	onpointerenter={show}
	onpointerleave={hide}
	onpointerdown={hide}
	{onfocusin}
	onfocusout={hide}
>
	{@render children()}
</span>
{#if open}
	<span use:portal class="tip {pos.side}" role="tooltip" style:left="{pos.x}px" style:top="{pos.y}px">
		{text}
	</span>
{/if}

<style>
	.tip-wrap {
		display: inline-flex;
	}
	.tip {
		position: fixed;
		z-index: 120;
		padding: 4px 8px;
		border-radius: 6px;
		background: var(--bg-inverse);
		color: var(--text-inverse);
		font-size: 12px;
		font-weight: 500;
		line-height: 1.5;
		white-space: nowrap;
		pointer-events: none;
		animation: tip-in 0.12s ease;
	}
	.bottom {
		transform: translateX(-50%);
	}
	.top {
		transform: translate(-50%, -100%);
	}
	@keyframes tip-in {
		from {
			opacity: 0;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.tip {
			animation: none;
		}
	}
</style>
