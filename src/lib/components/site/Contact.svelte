<script lang="ts">
	import SectionHeader from './SectionHeader.svelte';
	import type { ContactSettings } from '#lib/types.ts';
	import { shortBookingLink } from '#lib/booking.ts';
	import { hoursParts, utcOffset, type Hours } from '#lib/availability.ts';
	let { contact, hours = null }: { contact: ContactSettings; hours?: Hours | null } = $props();
	// With no link text yet, the link reads as its own address.
	const text = $derived(contact.linkText || shortBookingLink(contact.bookingUrl));
</script>

<section id="contact" class="section">
	<SectionHeader title="Get in touch" />
	<p class="t-body secondary line">
		{contact.message}
		<a href={contact.bookingUrl} target="_blank" rel="noopener noreferrer">{text}</a>.
		{#if hours}
			I'm free
			<strong>
				{#each hoursParts(hours) as part}{part.days} <span class="time">{part.time}</span>{' '}{/each}{utcOffset(hours.timeZone)}</strong
			>.
		{/if}
	</p>
</section>

<style>
	.section {
		display: flex;
		flex-direction: column;
		gap: 16px;
		scroll-margin-top: 88px;
	}
	/* Two lines of about the same length on desktop. Phones wrap as usual. */
	.line {
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	strong {
		font-weight: 500;
		color: var(--text-primary);
	}
	.time {
		white-space: nowrap;
	}
	a {
		color: var(--text-primary);
		font-weight: 500;
		text-decoration: underline;
		text-decoration-color: var(--text-primary);
		text-underline-offset: 4px;
		transition: text-decoration-color 0.15s ease;
		overflow-wrap: anywhere;
	}
	a:hover {
		text-decoration-color: var(--accent);
	}
	@media (max-width: 720px) {
		.line {
			text-wrap: wrap;
		}
	}
</style>
