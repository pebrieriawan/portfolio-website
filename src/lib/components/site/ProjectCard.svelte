<script lang="ts">
	import Icon from '#lib/components/Icon.svelte';
	import type { Project } from '#lib/types.ts';

	let { project }: { project: Project & { iconSvg: string | null } } = $props();
</script>

<a class="card" href={project.githubUrl} target="_blank" rel="noopener noreferrer">
	<div class="head">
		<span class="tile"><Icon icon={project.icon} svg={project.iconSvg} size={16} /></span>
		<h3 class="title">{project.title}</h3>
	</div>
	<p class="desc">{project.description}</p>
	<svg class="arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
		<path d="M12 6h-6a2 2 0 0 0 -2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-6" />
		<path d="M11 13l9 -9" />
		<path d="M15 4h5v5" />
	</svg>
	<span class="sr-only">(opens GitHub)</span>
</a>

<style>
	.card {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: 10px;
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
		width: 28px;
		height: 28px;
		border-radius: 6px;
		background: var(--bg-subtle);
	}
	.title {
		font-size: 15px;
		font-weight: 500;
		line-height: 1.7;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.desc {
		font-size: 13px;
		line-height: 1.6;
		color: var(--text-secondary);
		height: 42px;
		overflow: hidden;
		display: -webkit-box;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		-webkit-box-orient: vertical;
	}
	.arrow {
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
