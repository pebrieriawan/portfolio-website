<script lang="ts">
	import Hero from '#lib/components/site/Hero.svelte';
	import TechStack from '#lib/components/site/TechStack.svelte';
	import Projects from '#lib/components/site/Projects.svelte';

	let { data } = $props();
	const s = $derived(data.settings);
</script>

<Hero profile={s.profile} hasCv={!!s.profile.cvFileId} />

{#if s.sections.techStack && data.badges.length}
	<TechStack badges={data.badges} />
{/if}

{#if s.sections.projects && data.projects.length}
	<Projects projects={data.projects} />
{/if}
