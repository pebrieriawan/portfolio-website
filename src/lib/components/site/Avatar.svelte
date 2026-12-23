<script lang="ts">
	let { photoFileId, initials, size = 72, alt = '' }: { photoFileId: string | null; initials: string; size?: number; alt?: string } =
		$props();
	// Initials: 20px on the site, 16px in Profile, 12px in the sidebar.
	const text = $derived(size <= 32 ? 12 : size > 72 ? 16 : 20);
</script>

<span class="avatar" style:width="{size}px" style:height="{size}px" style:font-size="{text}px" class:small={size <= 32}>
	{#if photoFileId}
		<img src="/files/{photoFileId}" {alt} width={size} height={size} />
	{:else}
		{initials}
	{/if}
</span>

<style>
	.avatar {
		display: inline-flex;
		flex: none;
		align-items: center;
		justify-content: center;
		overflow: hidden;
		border-radius: 50%;
		background: var(--accent-subtle);
		border: 1px solid var(--border-default);
		color: var(--accent-strong);
		font-weight: 600;
		line-height: 1;
	}
	.small {
		font-weight: 500;
	}
	img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
</style>
