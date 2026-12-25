<script lang="ts">
	import { page } from '$app/state';
	import Button from '#lib/components/ui/Button.svelte';

	const missing = $derived(page.status === 404);
	const project = $derived(missing && page.route.id === '/admin/(app)/projects/[id]');
</script>

<section class="error">
	<p class="t-label-section">Error {page.status}</p>
	<h1 class="t-display">{project ? 'Project not found' : missing ? 'Page not found' : 'Something went wrong'}</h1>
	<p class="t-body text">
		{#if project}
			It may have been deleted, or the address was typed wrong.
		{:else if missing}
			It may have moved, or the address was typed wrong.
		{:else}
			The page couldn't load. Try again in a moment.
		{/if}
	</p>
	<div class="actions">
		<Button variant="primary" href={project ? '/admin/projects' : '/admin'}>{project ? 'Back to projects' : 'Back to overview'}</Button>
	</div>
</section>

<style>
	/* The same block as the site's error page, in the middle of the admin's content. */
	.error {
		display: flex;
		flex-direction: column;
		flex: 1;
		gap: 16px;
		justify-content: center;
		width: 100%;
		max-width: 560px;
		margin: 0 auto;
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
