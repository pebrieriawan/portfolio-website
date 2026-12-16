<script lang="ts">
	import type { Snippet } from 'svelte';
	import { onMount } from 'svelte';
	import { fade, scale } from 'svelte/transition';
	import { cubicOut } from 'svelte/easing';
	import X from '#lib/components/icons/X.svelte';

	interface Props {
		title: string;
		description?: string;
		width?: number;
		onclose: () => void;
		icon?: Snippet;
		children?: Snippet;
		footer?: Snippet;
	}
	let { title, description = '', width = 440, onclose, icon, children, footer }: Props = $props();
	let panel: HTMLDivElement;
	const uid = $props.id();

	onMount(() => {
		const prevFocus = document.activeElement as HTMLElement | null;
		const prevOverflow = document.body.style.overflow;
		document.body.style.overflow = 'hidden';
		const first = panel.querySelector<HTMLElement>(
			'input:not([disabled]), textarea, select, [data-autofocus]'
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
</script>

<div class="scrim" transition:fade={{ duration: 150 }} onclick={onclose} aria-hidden="true"></div>
<div class="center">
	<div
		bind:this={panel}
		class="panel"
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
			<h2 id="{uid}-title" class="t-h3">{title}</h2>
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
		top: 16px;
		right: 16px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 32px;
		height: 32px;
		border-radius: 8px;
		color: var(--text-muted);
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
		gap: 4px;
		padding-right: 32px;
	}
	.body {
		display: flex;
		flex-direction: column;
		gap: 16px;
	}
	.foot {
		display: flex;
		justify-content: flex-end;
		gap: 8px;
	}
</style>
