<script lang="ts">
	import Icon from '#lib/components/Icon.svelte';
	import SectionHeader from './SectionHeader.svelte';
	import type { Badge } from '#lib/types.ts';

	let { badges }: { badges: (Badge & { iconSvg: string | null })[] } = $props();
</script>

<section id="tech-stack" class="section">
	<SectionHeader title="Tech stack" description="Languages and tools I work with:" />
	<ul class="badges">
		{#each badges as badge (badge.id)}
			<li class="badge">
				<Icon icon={badge.icon} svg={badge.iconSvg} size={16} />
				<span>{badge.name}</span>
			</li>
		{/each}
	</ul>
</section>

<style>
	.section {
		display: flex;
		flex-direction: column;
		gap: 16px;
		scroll-margin-top: 88px;
	}
	.badges {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.badge {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		height: 32px;
		padding: 0 12px;
		border-radius: 16px;
		background: var(--bg-subtle);
		font-size: 13px;
		font-weight: 500;
		line-height: 1.6;
	}
</style>
