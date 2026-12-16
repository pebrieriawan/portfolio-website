<script lang="ts">
	import type { Settings } from '#lib/types.ts';
	let { settings }: { settings: Settings } = $props();
	const year = new Date().getFullYear();
</script>

<footer class="footer">
	<div class="divider"></div>
	<div class="row t-caption muted">
		<span>&copy; {year} {settings.site.copyrightName}</span>
		{#if settings.site.footerNote}<span>{settings.site.footerNote}</span>{/if}
	</div>
</footer>

<style>
	.footer {
		width: 100%;
		max-width: 640px;
		margin: 0 auto;
		padding: 0 0 40px;
		display: flex;
		flex-direction: column;
		gap: 20px;
	}
	.divider {
		height: 1px;
		background: var(--border-default);
	}
	.row {
		display: flex;
		justify-content: space-between;
		gap: 16px;
		flex-wrap: wrap;
	}
	@media (max-width: 720px) {
		.footer {
			padding: 0 20px 32px;
		}
	}
</style>
