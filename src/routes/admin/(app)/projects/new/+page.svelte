<script lang="ts">
	import ProjectForm from '#lib/components/admin/ProjectForm.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import { page } from '$app/state';

	let { data } = $props();
	const review = $derived(data.review);
</script>

{#key page.url.search}
	{#if review}
		{#if review.problem}<p class="problem t-small">{review.problem}</p>{/if}
		<ProjectForm
			title="Review import"
			subtitle={review.total > 1
				? `Check the details, then save. ${review.total} repositories left to review.`
				: 'Check the details, then save.'}
			values={data.values}
			saveLabel="Save project"
			cancelHref="/admin/projects"
		>
			{#snippet extraActions()}
				{#if review.total > 1}<Button href={review.skipHref}>Skip</Button>{/if}
			{/snippet}
		</ProjectForm>
	{:else}
		<ProjectForm title="Add project" subtitle="Fill in the details for the new project card." values={data.values} />
	{/if}
{/key}

<style>
	.problem {
		padding: 10px 12px;
		border-radius: 8px;
		background: var(--danger-bg);
		color: var(--danger-text);
	}
</style>
