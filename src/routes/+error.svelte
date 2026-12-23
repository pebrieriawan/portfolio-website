<script lang="ts">
	import { page } from '$app/state';
	import Button from '#lib/components/ui/Button.svelte';

	// Shown when a page can't be loaded at all, for example when the server doesn't answer.
	const missing = $derived(page.status === 404);
	const admin = $derived(page.url.pathname.startsWith('/admin'));
</script>

<svelte:head>
	<title>{missing ? 'Page not found' : 'Something went wrong'}</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<main class="error">
	<p class="t-label-section">Error {page.status}</p>
	<h1 class="t-display">{missing ? 'Page not found' : 'Something went wrong'}</h1>
	<p class="t-body text">
		{#if missing}
			This link doesn’t lead to a page on this site. It may have been removed, or the address was typed wrong.
		{:else}
			The page couldn’t load. Try again in a moment.
		{/if}
	</p>
	<div class="actions">
		<Button variant="primary" onclick={() => location.reload()}>Try again</Button>
		<Button href={admin ? '/admin' : '/'} data-sveltekit-reload>{admin ? 'Back to overview' : 'Back to home'}</Button>
	</div>
</main>

<style>
	/* The same block as the other error pages, in the middle of an empty page. */
	.error {
		display: flex;
		flex-direction: column;
		gap: 16px;
		justify-content: center;
		width: 100%;
		max-width: 608px;
		min-height: 100dvh;
		margin: 0 auto;
		padding: 24px;
	}
	h1 {
		margin: 0;
	}
	.text {
		margin: 0;
		text-wrap: pretty;
	}
	.actions {
		display: flex;
		gap: 12px;
		margin-top: 4px;
	}
</style>
