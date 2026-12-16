<script lang="ts">
	import ProjectForm from '#lib/components/admin/ProjectForm.svelte';
	let { data } = $props();
</script>

{#key data.project.id}
	<ProjectForm title="Edit project" subtitle={data.project.title} values={data.project} />
{/key}
