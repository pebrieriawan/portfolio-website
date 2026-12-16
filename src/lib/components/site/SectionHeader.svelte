<script lang="ts">
	let { title, description = '' }: { title: string; description?: string } = $props();
</script>

<header class="head">
	<h2 class="t-label-section muted">{title}</h2>
	{#if description}<p class="t-body secondary">{description}</p>{/if}
</header>

<style>
	.head {
		display: flex;
		flex-direction: column;
		gap: 6px;
	}
</style>
