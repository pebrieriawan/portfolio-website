<script lang="ts">
	import Hero from '#lib/components/site/Hero.svelte';
	import TechStack from '#lib/components/site/TechStack.svelte';
	import Projects from '#lib/components/site/Projects.svelte';
	import FindMe from '#lib/components/site/FindMe.svelte';
	import Contact from '#lib/components/site/Contact.svelte';
	import { reportVisit } from '#lib/track.ts';
	import { onMount } from 'svelte';
	import { page } from '$app/state';

	let { data } = $props();

	onMount(reportVisit);

	const s = $derived(data.settings);
	const url = $derived(page.url.origin + '/');
	const jsonLd = $derived(
		JSON.stringify({
			'@context': 'https://schema.org',
			'@type': 'Person',
			name: s.profile.fullName,
			email: data.email ? `mailto:${data.email}` : undefined,
			url,
			sameAs: data.socialLinks.filter((l) => /^https?:/.test(l.url)).map((l) => l.url)
		}).replace(/</g, '\\u003c')
	);
</script>

<svelte:head>
	<title>{s.site.title}</title>
	<meta name="description" content={s.site.description} />
	<link rel="canonical" href={url} />
	<meta property="og:type" content="profile" />
	<meta property="og:title" content={s.site.title} />
	<meta property="og:description" content={s.site.description} />
	<meta property="og:url" content={url} />
	{#if s.profile.photoFileId}
		<meta property="og:image" content="{page.url.origin}/files/{s.profile.photoFileId}" />
	{/if}
	<meta name="twitter:card" content="summary" />
	<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)" />
	<meta name="theme-color" content="#0f0f10" media="(prefers-color-scheme: dark)" />
	{@html `<script type="application/ld+json">${jsonLd}</script>`}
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
	<Contact contact={s.contact} hours={data.hours} />
{/if}
