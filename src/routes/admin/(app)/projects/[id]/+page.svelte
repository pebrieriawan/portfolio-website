<script lang="ts">
	import ProjectForm from '#lib/components/admin/ProjectForm.svelte';
	let { data } = $props();
</script>

{#key data.project.id}
	<ProjectForm title="Edit project" subtitle="Update how {data.project.title} shows on your site." values={data.project} editing />
{/key}
