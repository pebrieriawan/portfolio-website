<script lang="ts">
	import type { Snippet } from 'svelte';
	import { onMount } from 'svelte';
	import { fade, scale } from 'svelte/transition';
	import { cubicOut } from 'svelte/easing';
	import X from '#lib/components/icons/X.svelte';

	interface Props {
		title: string;
		description?: string;
		/** A title bar with a line under it, for windows that hold lists. */
		bar?: boolean;
		/** Less space at the sides on phones. */
		tight?: boolean;
		/** The bigger title of the Import window. */
		large?: boolean;
		width?: number;
		onclose: () => void;
		icon?: Snippet;
		children?: Snippet;
		footer?: Snippet;
	}
	let { title, description = '', bar = false, tight = false, large = false, width = 440, onclose, icon, children, footer }: Props = $props();
	let panel: HTMLDivElement;
	const uid = $props.id();

	onMount(() => {
		const prevFocus = document.activeElement as HTMLElement | null;
		const prevOverflow = document.body.style.overflow;
		document.body.style.overflow = 'hidden';
		const first = panel.querySelector<HTMLElement>(
			'input:not([disabled], [hidden], [type=hidden]), textarea, select, [data-autofocus]'
		);
		(first ?? panel).focus();
		return () => {
			document.body.style.overflow = prevOverflow;
			prevFocus?.focus?.();
		};
	});

	function onkeydown(e: KeyboardEvent) {
		if (e.key === 'Escape') {
			e.stopPropagation();
			onclose();
			return;
		}
		if (e.key !== 'Tab') return;
		// Keep keyboard focus inside the dialog.
		const items = [...panel.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]), textarea, select, [tabindex]:not([tabindex="-1"])')];
		if (!items.length) return;
		const first = items[0];
		const last = items[items.length - 1];
		if (e.shiftKey && document.activeElement === first) {
			e.preventDefault();
			last.focus();
		} else if (!e.shiftKey && document.activeElement === last) {
			e.preventDefault();
			first.focus();
		}
	}
	// A button that is disabled or removed after a click drops the focus to the page:
	// Escape still closes the window and Tab goes back into it.
	function onpagekey(e: KeyboardEvent) {
		if (document.activeElement && document.activeElement !== document.body) return;
		if (e.key === 'Escape') onclose();
		else if (e.key === 'Tab') (e.preventDefault(), panel.focus());
	}
</script>

<svelte:window onkeydown={onpagekey} />

<div class="scrim" transition:fade={{ duration: 150 }} onclick={onclose} aria-hidden="true"></div>
<div class="center">
	<div
		bind:this={panel}
		class="panel"
		class:bar
		class:tight
		style:max-width="{width}px"
		role="dialog"
		aria-modal="true"
		aria-labelledby="{uid}-title"
		aria-describedby={description ? `${uid}-desc` : undefined}
		tabindex="-1"
		{onkeydown}
		transition:scale={{ start: 0.96, duration: 180, easing: cubicOut }}
	>
		<button class="close" type="button" aria-label="Close" onclick={onclose}><X size={18} /></button>
		{#if icon}<div class="icon">{@render icon()}</div>{/if}
		<header class="head">
			<h2 id="{uid}-title" class={bar ? 'bar-title' : large ? 't-h2' : 't-h3'}>{title}</h2>
			{#if description}<p id="{uid}-desc" class="t-small secondary">{description}</p>{/if}
		</header>
		{#if children}<div class="body">{@render children()}</div>{/if}
		{#if footer}<footer class="foot">{@render footer()}</footer>{/if}
	</div>
</div>

<style>
	.scrim {
		position: fixed;
		inset: 0;
		z-index: 80;
		background: var(--scrim);
	}
	.center {
		position: fixed;
		inset: 0;
		z-index: 81;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		place-items: center;
		padding: 16px;
		pointer-events: none;
		overflow-y: auto;
	}
	.panel {
		position: relative;
		width: 100%;
		display: flex;
		flex-direction: column;
		gap: 20px;
		padding: 24px;
		border-radius: 12px;
		background: var(--bg-surface);
		border: 1px solid var(--border-card);
		box-shadow: var(--shadow-pop);
		pointer-events: auto;
		outline: none;
	}
	.close {
		position: absolute;
		top: 18px;
		right: 23px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		z-index: 1;
		width: 36px;
		height: 36px;
		border-radius: 8px;
		color: var(--text-primary);
		transition:
			background-color 0.15s ease,
			color 0.15s ease;
	}
	.close:hover {
		background: var(--bg-subtle);
		color: var(--text-primary);
	}
	.icon {
		margin-bottom: -8px;
	}
	.head {
		display: flex;
		flex-direction: column;
		gap: 6px;
		padding-right: 40px;
	}
	.body {
		display: flex;
		flex-direction: column;
		gap: 16px;
	}
	.panel.bar {
		gap: 0;
		padding: 0;
	}
	.bar .head {
		justify-content: center;
		height: 64px;
		padding: 0 56px 0 24px;
		border-bottom: 1px solid var(--border-default);
	}
	.bar-title {
		font-size: 18px;
		font-weight: 500;
		line-height: 1.4;
	}
	.bar .close {
		top: 15px;
		right: 16px;
		width: 32px;
		height: 32px;
		color: var(--text-secondary);
	}
	.bar .body {
		gap: 0;
		padding: 20px 24px 24px;
	}
	@media (max-width: 760px) {
		.bar.tight .head {
			padding-left: 16px;
		}
		.bar.tight .close {
			right: 8px;
		}
		.bar.tight .body {
			padding: 16px;
		}
	}
	.foot {
		display: flex;
		justify-content: flex-end;
		gap: 8px;
	}
</style>
