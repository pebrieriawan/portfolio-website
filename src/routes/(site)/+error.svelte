<script lang="ts">
	import { page } from '$app/state';
	import Button from '#lib/components/ui/Button.svelte';

	const missing = $derived(page.status === 404);
</script>

<svelte:head>
	<title>{missing ? 'Page not found' : 'Something went wrong'}</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<section class="error">
	<p class="t-label-section">Error {page.status}</p>
	<h1 class="t-display">{missing ? 'Page not found' : 'Something went wrong'}</h1>
	<p class="t-body text">
		{#if missing}
			This link doesn’t lead to a page on this site. It may have been removed, or the address was typed wrong.
		{:else}
			The page couldn’t load. Try again in a moment.
		{/if}
	</p>
	<div class="actions"><Button variant="primary" href="/">Back to home</Button></div>
</section>

<style>
	.error {
		display: flex;
		flex-direction: column;
		flex: 1;
		gap: 16px;
		justify-content: center;
		padding-bottom: 56px;
	}
	h1 {
		margin: 0;
	}
	.text {
		margin: 0;
		text-wrap: pretty;
	}
	.actions {
		margin-top: 4px;
	}
	@media (max-width: 720px) {
		.error {
			padding-bottom: 32px;
		}
	}
</style>
