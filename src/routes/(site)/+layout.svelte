<script lang="ts">
	import Navbar from '#lib/components/site/Navbar.svelte';
	import Footer from '#lib/components/site/Footer.svelte';
	import Toaster from '#lib/components/ui/Toaster.svelte';

	let { data, children } = $props();
</script>

<div class="site">
	<Navbar settings={data.settings} socialLinks={data.socialLinks} filled={data.filled} />
	<main class="page">
		{@render children()}
	</main>
	<Footer settings={data.settings} />
</div>
<Toaster />

<style>
	/* On a short page the footer stays at the bottom of the screen. */
	.site {
		display: flex;
		flex-direction: column;
		min-height: 100dvh;
	}
	.page {
		flex: 1 0 auto;
		width: 100%;
		max-width: 640px;
		margin: 0 auto;
		padding: 56px 0 64px;
		display: flex;
		flex-direction: column;
		gap: 64px;
	}
	@media (max-width: 720px) {
		.page {
			padding: 32px 24px 48px;
			gap: 48px;
		}
	}
</style>
