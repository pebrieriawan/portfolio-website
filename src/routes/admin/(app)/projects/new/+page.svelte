<script lang="ts">
	import ProjectForm from '#lib/components/admin/ProjectForm.svelte';
	let { data } = $props();
</script>

<ProjectForm title="Add project" subtitle="Fill in the details for the new project card." values={data.values} />
