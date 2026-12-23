<script lang="ts">
	import SectionHeader from './SectionHeader.svelte';
	import SocialPill from './SocialPill.svelte';
	import type { SocialLink } from '#lib/types.ts';

	let { links }: { links: (SocialLink & { iconSvg: string | null })[] } = $props();
</script>

<section id="find-me" class="section">
	<SectionHeader title="Find me on" description="You can find me on these platforms:" />
	<div class="pills">
		{#each links as link (link.id)}
			<SocialPill {link} />
		{/each}
	</div>
</section>

<style>
	.section {
		display: flex;
		flex-direction: column;
		gap: 16px;
		scroll-margin-top: 88px;
	}
	.pills {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}
</style>
