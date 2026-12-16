<script lang="ts">
	import TriangleAlert from '@lucide/svelte/icons/triangle-alert';
</script>

<span class="danger-icon"><TriangleAlert size={20} /></span>

<style>
	.danger-icon {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 40px;
		height: 40px;
		border-radius: 10px;
		background: var(--danger-bg);
		color: var(--danger-text);
	}
</style>
