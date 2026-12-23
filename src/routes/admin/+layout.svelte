<script lang="ts">
	import { onMount } from 'svelte';
	import { beforeNavigate } from '$app/navigation';
	import { navigating } from '$app/state';
	import { toast } from '#lib/toast.svelte.ts';
	import Toaster from '#lib/components/ui/Toaster.svelte';
	let { children } = $props();

	// Without internet the next page can't load, so this one stays.
	beforeNavigate((nav) => {
		if (navigator.onLine || nav.willUnload) return;
		nav.cancel();
		toast('Connection lost. Check your internet and try again.', 'error');
	});

	// iPhones zoom in when a small text field gets focus, and stay zoomed. Pinch to zoom still works.
	onMount(() => {
		const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
		if (apple) document.querySelector('meta[name=viewport]')?.setAttribute('content', 'width=device-width, initial-scale=1, maximum-scale=1');
	});
</script>

<svelte:head>
	<meta name="robots" content="noindex" />
</svelte:head>

{#if navigating.to}<div class="loading" aria-hidden="true"></div>{/if}
{@render children()}
<Toaster />

<style>
	/* Shows while the next page loads, after a moment, so quick pages never show it. */
	.loading {
		position: fixed;
		inset: 0 0 auto;
		z-index: 90;
		height: 2px;
		background: var(--accent);
		transform-origin: left;
		opacity: 0;
		animation: load 8s 0.3s var(--ease-out) forwards;
	}
	@keyframes load {
		0% {
			opacity: 1;
			transform: scaleX(0);
		}
		100% {
			opacity: 1;
			transform: scaleX(0.95);
		}
	}
</style>
