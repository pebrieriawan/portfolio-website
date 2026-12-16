<script lang="ts">
	import Navbar from '#lib/components/site/Navbar.svelte';
	import Footer from '#lib/components/site/Footer.svelte';
	import Toaster from '#lib/components/ui/Toaster.svelte';

	let { data, children } = $props();
</script>

<Navbar settings={data.settings} socialLinks={data.socialLinks} email={data.email} />

<main class="page">
	{@render children()}
</main>

<Footer settings={data.settings} />
<Toaster />

<style>
	.page {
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
			padding: 32px 20px 56px;
			gap: 48px;
		}
	}
</style>
