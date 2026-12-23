<script lang="ts">
	import ProjectCard from './ProjectCard.svelte';
	import SectionHeader from './SectionHeader.svelte';
	import type { Project } from '#lib/types.ts';

	let { projects }: { projects: (Project & { iconSvg: string | null })[] } = $props();
</script>

<section id="projects" class="section">
	<SectionHeader title="Projects" description="Things I've built, past and ongoing:" />
	<div class="grid">
		{#each projects as project (project.id)}
			<ProjectCard {project} />
		{/each}
	</div>
</section>

<style>
	.section {
		display: flex;
		flex-direction: column;
		gap: 24px;
		scroll-margin-top: 88px;
	}
	.grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 16px;
	}
	@media (max-width: 720px) {
		.grid {
			grid-template-columns: minmax(0, 1fr);
			gap: 12px;
		}
	}
</style>
