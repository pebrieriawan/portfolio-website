<script lang="ts">
	let { data } = $props();
	const s = $derived(data.settings);
</script>

<svelte:head>
	<title>{s.site.title}</title>
	<meta name="description" content={s.site.description} />
</svelte:head>
