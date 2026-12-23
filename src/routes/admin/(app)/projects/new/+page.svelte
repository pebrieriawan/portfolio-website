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
			subtitle="Check an imported GitHub project before adding it."
			values={data.values}
			saveLabel="Save project"
			cancelHref="/admin/projects"
		>
			{#snippet extraActions()}
				{#if review.total > 1}<Button href={review.skipHref}>Skip</Button>{/if}
			{/snippet}
		</ProjectForm>
	{:else}
		<ProjectForm title="Add project" subtitle="Add a new project to show on your site." values={data.values} />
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
