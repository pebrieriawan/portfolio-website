<script lang="ts">
	import Icon from '#lib/components/Icon.svelte';
	import ExternalLink from '#lib/components/icons/ExternalLink.svelte';
	import type { Project } from '#lib/types.ts';
	import { isGithubUrl } from '#lib/project-source.ts';
	import { sendCount } from '#lib/track.ts';

	let { project }: { project: Project & { iconSvg: string | null } } = $props();

	// Counts the click for Top projects in the admin. The link opens as usual.
	function track(e: MouseEvent) {
		if (e.button > 1) return;
		sendCount(`/api/click?project=${project.id}`);
	}
	const isGithub = $derived(isGithubUrl(project.githubUrl));
</script>

<a class="card" href={project.githubUrl} target="_blank" rel="noopener noreferrer" onclick={track} onauxclick={track}>
	<div class="head">
		<span class="tile"><Icon icon={project.icon} svg={project.iconSvg} size={16} /></span>
		<h3 class="title">{project.title}</h3>
	</div>
	<p class="desc">{project.description}</p>
	<span class="arrow"><ExternalLink size={16} /></span>
	<span class="sr-only">(opens {isGithub ? 'GitHub' : 'the website'})</span>
</a>

<style>
	.card {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: 12px;
		height: 114px;
		padding: 16px 40px 16px 16px;
		border-radius: 12px;
		background: var(--bg-surface);
		border: 1px solid var(--border-default);
		transition:
			border-color 0.18s ease,
			transform 0.18s var(--ease-out),
			box-shadow 0.18s ease;
	}
	.card:hover {
		border-color: var(--border-strong);
		transform: translateY(-2px);
		box-shadow: var(--shadow-card);
	}
	.head {
		display: flex;
		align-items: center;
		gap: 8px;
		min-width: 0;
	}
	.tile {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		flex: none;
		width: 24px;
		height: 24px;
		border-radius: 6px;
		border: 1px solid var(--border-default);
		background: var(--bg-subtle);
	}
	.title {
		font-size: 15px;
		font-weight: 500;
		line-height: 26px;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.desc {
		font-size: 13px;
		line-height: 21px;
		color: var(--text-secondary);
		height: 42px;
		overflow: hidden;
		display: -webkit-box;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		-webkit-box-orient: vertical;
	}
	.arrow {
		display: flex;
		position: absolute;
		top: 16px;
		right: 16px;
		color: var(--text-muted);
		opacity: 0;
		transform: translate(-2px, 2px);
		transition:
			opacity 0.18s ease,
			transform 0.18s var(--ease-out);
	}
	.card:hover .arrow,
	.card:focus-visible .arrow {
		opacity: 1;
		transform: none;
	}
</style>
