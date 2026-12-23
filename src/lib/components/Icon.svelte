<script lang="ts">
	// Shows an icon from the server-rendered SVG, or an uploaded image ("file:<id>").
	interface Props {
		icon: string;
		svg?: string | null;
		size?: number;
		alt?: string;
	}
	let { icon, svg = null, size = 16, alt = '' }: Props = $props();
	const fileId = $derived(icon.startsWith('file:') ? icon.slice(5) : null);
</script>

<span class="icon" class:app={icon.startsWith('app:')} style:width="{size}px" style:height="{size}px">
	{#if fileId}
		<img src="/files/{fileId}" {alt} width={size} height={size} loading="lazy" decoding="async" />
	{:else if svg}
		<!-- svg is rendered on the server from the bundled icon sets, never from user input -->
		{@html svg}
	{/if}
</span>

<style>
	.icon {
		display: inline-flex;
		flex: none;
		align-items: center;
		justify-content: center;
		color: var(--text-primary);
	}
	/* Plain icons (globe, file, link) can be a softer color than logos. */
	.app {
		color: var(--app-icon, var(--text-primary));
	}
	.icon :global(svg),
	img {
		width: 100%;
		height: 100%;
		object-fit: contain;
	}
</style>
