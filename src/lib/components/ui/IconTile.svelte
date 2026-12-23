<script lang="ts">
	import Icon from '#lib/components/Icon.svelte';
	let { icon, svg = null, size = 40, iconSize = 18 }: { icon: string; svg?: string | null; size?: number; iconSize?: number } =
		$props();
</script>

<span class="tile" style:width="{size}px" style:height="{size}px" style:border-radius="{size >= 48 ? 10 : size >= 40 ? 8 : 6}px">
	<Icon {icon} {svg} size={iconSize} />
</span>

<style>
	.tile {
		display: inline-flex;
		flex: none;
		align-items: center;
		justify-content: center;
		background: var(--bg-subtle);
	}
</style>
