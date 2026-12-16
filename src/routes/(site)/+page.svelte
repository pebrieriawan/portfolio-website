<script lang="ts">
	import Hero from '#lib/components/site/Hero.svelte';

	let { data } = $props();
	const s = $derived(data.settings);
</script>

<Hero profile={s.profile} hasCv={!!s.profile.cvFileId} />
