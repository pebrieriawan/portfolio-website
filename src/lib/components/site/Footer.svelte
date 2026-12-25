<script lang="ts">
	import type { Settings } from '#lib/types.ts';
	let { settings }: { settings: Settings } = $props();
	const year = new Date().getFullYear();
	const copyright = $derived(settings.theme.showCopyright && settings.site.copyrightName);
	const note = $derived(settings.theme.showFooterNote && settings.site.footerNote);
</script>

{#if copyright || note}
	<footer class="footer">
		<div class="divider"></div>
		<div class="row t-caption muted">
			{#if copyright}<span>&copy; {year} {settings.site.copyrightName}</span>{/if}
			{#if note}<span class="note">{settings.site.footerNote}</span>{/if}
		</div>
	</footer>
{/if}

<style>
	.footer {
		width: 100%;
		max-width: 640px;
		margin: 0 auto;
		padding: 0 0 64px;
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
		/* A very long word wraps instead of making the page wider. */
		overflow-wrap: anywhere;
	}
	/* Stays at the bottom right, also when the copyright is hidden. */
	.note {
		margin-left: auto;
	}
	@media (max-width: 720px) {
		.footer {
			padding: 0 24px 40px;
		}
	}
</style>
