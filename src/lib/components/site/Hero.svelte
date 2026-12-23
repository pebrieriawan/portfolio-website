<script lang="ts">
	import Mail from '#lib/components/icons/Mail.svelte';
	import FileText from '#lib/components/icons/FileText.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import Avatar from './Avatar.svelte';
	import { toast } from '#lib/toast.svelte.ts';
	import { sendCount } from '#lib/track.ts';
	import type { Profile } from '#lib/types.ts';

	let {
		profile,
		initials,
		email,
		hasCv
	}: { profile: Profile; initials: string; email: string; hasCv: boolean } = $props();

	// Counted here and not at /cv.pdf, because bots follow every link on the page.
	function downloadCv() {
		sendCount('/api/click?cv');
		toast('Downloading CV', 'download');
	}
</script>

<section class="hero">
	<Avatar photoFileId={profile.photoFileId} {initials} alt={profile.fullName} />
	<h1 class="t-display">
		{profile.greeting}
		<span class="name">{profile.fullName}</span>!
	</h1>
	<p class="intro t-body">{profile.intro}</p>
	<div class="actions">
		{#if email}
			<Button variant="primary" href="mailto:{email}">
				<Mail size={16} /> Send email
			</Button>
		{/if}
		{#if hasCv}
			<Button variant="secondary" href="/cv.pdf" download onclick={downloadCv}>
				<FileText size={16} /> Download CV
			</Button>
		{/if}
	</div>
</section>

<style>
	.hero {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 16px;
		/* A very long word wraps instead of making the page wider. */
		overflow-wrap: anywhere;
	}
	h1 {
		color: var(--text-primary);
	}
	.name {
		text-decoration: underline;
		text-decoration-color: var(--accent);
		text-decoration-thickness: 1.5px;
		text-underline-offset: 9px;
	}
	.intro {
		color: var(--text-primary);
	}
	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 12px;
		padding-top: 4px;
	}
	@media (max-width: 720px) {
		.name {
			text-decoration-thickness: 1px;
			text-underline-offset: 8px;
		}
		.intro {
			text-wrap: balance;
		}
	}
</style>
