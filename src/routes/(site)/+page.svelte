<script lang="ts">
	import Hero from '#lib/components/site/Hero.svelte';
	import TechStack from '#lib/components/site/TechStack.svelte';
	import Projects from '#lib/components/site/Projects.svelte';
	import FindMe from '#lib/components/site/FindMe.svelte';
	import Contact from '#lib/components/site/Contact.svelte';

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

{#if s.sections.projects && data.projects.length}
	<Projects projects={data.projects} />
{/if}

{#if s.sections.findMe && data.socialLinks.length}
	<FindMe links={data.socialLinks} />
{/if}

{#if s.sections.contact && s.contact.bookingUrl}
	<Contact contact={s.contact} hours={null} />
{/if}
