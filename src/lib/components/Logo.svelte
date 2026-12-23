<script lang="ts">
	let { text = 'PE', size = 16 }: { text?: string; size?: number } = $props();
</script>

<span class="logo" style:font-size="{size}px" style:gap="{size >= 20 ? 8 : 6}px" style:line-height={size >= 20 ? 1.3 : 1.5}>
	<span class="chev" aria-hidden="true">&gt;</span><span>{text}</span>
</span>

<style>
	.logo {
		display: inline-flex;
		align-items: center;
		font-weight: 500;
		color: var(--text-primary);
		letter-spacing: 0;
	}
	.chev {
		color: var(--accent);
	}
</style>
