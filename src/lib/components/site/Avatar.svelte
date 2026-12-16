<script lang="ts">
	let { photoFileId, initials, size = 72, alt = '' }: { photoFileId: string | null; initials: string; size?: number; alt?: string } =
		$props();
</script>

<span class="avatar" style:width="{size}px" style:height="{size}px" style:font-size="{Math.round(size * 0.28)}px">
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
	img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
</style>
