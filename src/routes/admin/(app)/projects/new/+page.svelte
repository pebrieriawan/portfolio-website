<script lang="ts">
	import ProjectForm from '#lib/components/admin/ProjectForm.svelte';

	let { data } = $props();
</script>

<ProjectForm title="Add project" subtitle="Add a new project to show on your site." values={data.values} />
