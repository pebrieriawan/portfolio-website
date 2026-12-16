<script lang="ts">
	import SectionHeader from './SectionHeader.svelte';
	let { email }: { email: string } = $props();
</script>

<section id="contact" class="section">
	<SectionHeader title="Get in touch" />
	<p class="t-body secondary">
		You can reach me anytime at <a href="mailto:{email}">{email}</a>.
	</p>
</section>

<style>
	.section {
		display: flex;
		flex-direction: column;
		gap: 6px;
		scroll-margin-top: 88px;
	}
	a {
		color: var(--text-primary);
		font-weight: 500;
		text-decoration: underline;
		text-decoration-color: var(--border-strong);
		text-underline-offset: 4px;
		transition: text-decoration-color 0.15s ease;
		overflow-wrap: anywhere;
	}
	a:hover {
		text-decoration-color: var(--accent);
	}
</style>
