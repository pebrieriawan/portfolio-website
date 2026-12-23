<script lang="ts">
	import Hero from '#lib/components/site/Hero.svelte';
	import TechStack from '#lib/components/site/TechStack.svelte';

	let { data } = $props();
	const s = $derived(data.settings);
</script>

<svelte:head>
	<title>{s.site.title}</title>
	<meta name="description" content={s.site.description} />
</svelte:head>

<Hero profile={s.profile} initials={s.site.logoText} email={data.email} hasCv={!!s.profile.cvFileId} />

{#if s.sections.techStack && data.badges.length}
	<TechStack badges={data.badges} />
{/if}
