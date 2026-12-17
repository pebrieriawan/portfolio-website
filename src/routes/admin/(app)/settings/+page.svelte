<script lang="ts">
	import type { Component } from 'svelte';
	import { enhance } from '$app/forms';
	import { untrack } from 'svelte';
	import Save from '#lib/components/icons/Save.svelte';
	import Lock from '#lib/components/icons/Lock.svelte';
	import Sun from '#lib/components/icons/Sun.svelte';
	import Moon from '#lib/components/icons/Moon.svelte';
	import Monitor from '@lucide/svelte/icons/monitor';
	import Check from '#lib/components/icons/Check.svelte';
	import PageHeader from '#lib/components/admin/PageHeader.svelte';
	import Card from '#lib/components/ui/Card.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import TextField from '#lib/components/ui/TextField.svelte';
	import Toggle from '#lib/components/ui/Toggle.svelte';
	import Modal from '#lib/components/ui/Modal.svelte';
	import UnsavedGuard from '#lib/components/ui/UnsavedGuard.svelte';
	import { toast } from '#lib/toast.svelte.ts';
	import ColorPicker from '#lib/components/admin/ColorPicker.svelte';
	import TimeZoneSelect from '#lib/components/admin/TimeZoneSelect.svelte';
	import { applyAccent, contrast, toRgb } from '#lib/accent.ts';
	import type { Accent, ThemeMode } from '#lib/types.ts';

	let { data } = $props();

	const pick = (d: typeof data) => ({
		site: { ...d.site },
		theme: { ...d.theme },
		sections: { ...d.sections },
		email: d.adminEmail
	});
	let saved = $state(untrack(() => pick(data)));
	let values = $state(untrack(() => pick(data)));
	let errors = $state<Record<string, string>>({});
	let saving = $state(false);
	const dirty = $derived(JSON.stringify(values) !== JSON.stringify(saved));

	const modes: { id: ThemeMode; label: string; icon: Component<{ size?: number; strokeWidth?: number }> }[] = [
		{ id: 'light', label: 'Light', icon: Sun },
		{ id: 'dark', label: 'Dark', icon: Moon },
		{ id: 'system', label: 'Match device', icon: Monitor }
	];
	// Custom accent: the last swatch opens a color picker.
	let customSwatch = $state<HTMLButtonElement>();
	let pickerOpen = $state(false);
	const customOn = $derived(
		contrast(toRgb(values.theme.customAccent), [255, 255, 255]) >= 2.2 ? '#ffffff' : '#18181b'
	);

	const accents: { id: Exclude<Accent, 'custom'>; label: string; color: string }[] = [
		{ id: 'amber', label: 'Amber', color: '#f59e0b' },
		{ id: 'orange', label: 'Orange', color: '#f97316' },
		{ id: 'rose', label: 'Rose', color: '#f43f5e' },
		{ id: 'fuchsia', label: 'Fuchsia', color: '#d946ef' },
		{ id: 'violet', label: 'Violet', color: '#8b5cf6' },
		{ id: 'blue', label: 'Blue', color: '#3b82f6' },
		{ id: 'teal', label: 'Teal', color: '#14b8a6' },
		{ id: 'green', label: 'Green', color: '#22c55e' }
	];

	// Change password
	let pwOpen = $state(false);
	let pwSaving = $state(false);
	let pwErrors = $state<Record<string, string>>({});
	let pw = $state({ current: '', next: '', confirm: '' });
	function openPassword() {
		pw = { current: '', next: '', confirm: '' };
		pwErrors = {};
		pwOpen = true;
	}
</script>

<UnsavedGuard {dirty} />

<form
	method="POST"
	action="?/save"
	class="page"
	use:enhance={() => {
		saving = true;
		return async ({ result, update }) => {
			saving = false;
			if (result.type === 'success') {
				errors = {};
				saved = JSON.parse(JSON.stringify(values));
				// Show the new accent in the admin straight away.
				applyAccent(values.theme.accent, values.theme.customAccent);
				toast('Settings saved. Your site is updated.');
				await update({ reset: false, invalidateAll: true });
			} else if (result.type === 'failure') {
				errors = (result.data?.errors as Record<string, string>) ?? {};
				toast('Check the fields marked in red.', 'error');
			} else {
				toast('Something went wrong. Try again.', 'error');
			}
		};
	}}
>
	<PageHeader title="Settings" subtitle="Your site details, sign-in and how the site looks.">
		{#snippet actions()}
			<Button type="submit" variant="primary" disabled={!dirty} loading={saving}>
				{#if !saving}<Save size={16} />{/if}
				{saving ? 'Saving...' : 'Save changes'}
			</Button>
		{/snippet}
	</PageHeader>

	<div class="layout">
		<div class="col">
			<Card title="Site" description="Shown in the browser tab and in search results.">
				<div class="fields">
					<TextField label="Site title" name="title" bind:value={values.site.title} error={errors.title} />
					<TextField
						label="Site description"
						name="description"
						multiline
						limit={160}
						bind:value={values.site.description}
						error={errors.description}
					/>
				</div>
			</Card>

			<Card title="Header and footer" description="Shown on every page of your site.">
				<div class="fields">
					<div class="pair">
						<TextField label="Logo text" name="logoText" bind:value={values.site.logoText} error={errors.logoText} />
						<TextField
							label="Copyright name"
							name="copyrightName"
							bind:value={values.site.copyrightName}
							error={errors.copyrightName}
						/>
					</div>
					<TextField
						label="Footer note"
						name="footerNote"
						bind:value={values.site.footerNote}
						error={errors.footerNote}
					/>
				</div>
			</Card>

			<Card title="Account" description="How you sign in to this admin.">
				<div class="fields">
					<TextField
						label="Sign-in email"
						name="email"
						type="email"
						autocomplete="username"
						bind:value={values.email}
						error={errors.email}
					/>
					<div class="pw-row">
						<div class="pw-text">
							<span class="t-small-medium">Password</span>
							<span class="t-caption muted">Changing it signs out your other devices.</span>
						</div>
						<Button onclick={openPassword}><Lock size={16} /> Change password</Button>
					</div>
				</div>
			</Card>
		</div>

		<div class="col">
			<Card title="Theme" description="How your website looks to visitors.">
				<div class="fields">
					<div class="group">
						<span class="t-small-medium" id="mode-label">Default mode</span>
						<div class="chips" role="radiogroup" aria-labelledby="mode-label">
							{#each modes as m (m.id)}
								<button
									type="button"
									role="radio"
									class="chip"
									aria-checked={values.theme.defaultMode === m.id}
									onclick={() => (values.theme.defaultMode = m.id)}
								>
									<m.icon size={16} strokeWidth={2.4} />
									{m.label}
								</button>
							{/each}
						</div>
						<input type="hidden" name="defaultMode" value={values.theme.defaultMode} />
						<span class="t-caption muted">Visitors can still switch with the theme button.</span>
					</div>
					<div class="group">
						<span class="t-small-medium" id="accent-label">Accent color</span>
						<div class="swatches" role="radiogroup" aria-labelledby="accent-label">
							{#each accents as a (a.id)}
								<button
									type="button"
									role="radio"
									class="swatch"
									style:--swatch={a.color}
									aria-checked={values.theme.accent === a.id}
									aria-label={a.label}
									title={a.label}
									onclick={() => (values.theme.accent = a.id)}
								>
									{#if values.theme.accent === a.id}<Check size={14} strokeWidth={2.5} />{/if}
								</button>
							{/each}
							<button
								bind:this={customSwatch}
								type="button"
								role="radio"
								class="swatch custom"
								class:chosen={values.theme.accent === 'custom'}
								style:--swatch={values.theme.customAccent}
								style:color={customOn}
								aria-checked={values.theme.accent === 'custom'}
								aria-label="Custom color {values.theme.customAccent.toUpperCase()}"
								title="Custom color"
								onclick={() => (pickerOpen = !pickerOpen)}
							>
								{#if values.theme.accent === 'custom'}<Check size={14} strokeWidth={2.5} />{/if}
							</button>
						</div>
						{#if pickerOpen && customSwatch}
							<ColorPicker
								anchor={customSwatch}
								value={values.theme.customAccent}
								oncancel={() => (pickerOpen = false)}
								onapply={(hex) => {
									values.theme.customAccent = hex;
									values.theme.accent = 'custom';
									pickerOpen = false;
								}}
							/>
						{/if}
						<input type="hidden" name="accent" value={values.theme.accent} />
						<input type="hidden" name="customAccent" value={values.theme.customAccent} />
						<span class="t-caption muted">Used for the name underline and highlights.</span>
					</div>
					<div class="toggles">
						<Toggle
							label="Show theme switch"
							description="The light and dark button in the menu."
							name="showThemeSwitch"
							bind:checked={values.theme.showThemeSwitch}
						/>
						<Toggle
							label="Show menu links"
							description="Links to each section in the top menu."
							name="showMenuLinks"
							bind:checked={values.theme.showMenuLinks}
						/>
					</div>
				</div>
			</Card>

			<Card title="Sections" description="Turn a section off to hide it from your home page.">
				<div class="toggles">
					<Toggle label="Tech stack" name="techStack" bind:checked={values.sections.techStack} />
					<Toggle label="Projects" name="projects" bind:checked={values.sections.projects} />
					<Toggle label="Find me on" name="findMe" bind:checked={values.sections.findMe} />
					<Toggle label="Contact" name="contact" bind:checked={values.sections.contact} />
				</div>
			</Card>

			<Card title="Date and time" description="Dates on your site and in the dashboard.">
				<TimeZoneSelect label="Time zone" name="timeZone" bind:value={values.site.timeZone} error={errors.timeZone} />
			</Card>
		</div>
	</div>
</form>

{#if pwOpen}
	<Modal title="Change password" description="Your other devices will be signed out." onclose={() => (pwOpen = false)}>
		<form
			id="pw-form"
			method="POST"
			action="?/password"
			class="pw-form"
			use:enhance={() => {
				pwSaving = true;
				return async ({ result }) => {
					pwSaving = false;
					if (result.type === 'success') {
						pwOpen = false;
						toast('Password changed');
					} else if (result.type === 'failure') {
						pwErrors = (result.data?.errors as Record<string, string>) ?? {};
					} else {
						toast('Something went wrong. Try again.', 'error');
					}
				};
			}}
		>
			<input type="text" name="username" autocomplete="username" value={saved.email} hidden />
			<TextField
				label="Current password"
				name="current"
				type="password"
				autocomplete="current-password"
				bind:value={pw.current}
				error={pwErrors.current}
			/>
			<TextField
				label="New password"
				name="next"
				type="password"
				autocomplete="new-password"
				bind:value={pw.next}
				error={pwErrors.next}
				helper="At least 10 characters."
			/>
			<TextField
				label="Confirm new password"
				name="confirm"
				type="password"
				autocomplete="new-password"
				bind:value={pw.confirm}
				error={pwErrors.confirm}
			/>
		</form>
		{#snippet footer()}
			<Button onclick={() => (pwOpen = false)}>Cancel</Button>
			<Button type="submit" form="pw-form" variant="primary" loading={pwSaving}>Change password</Button>
		{/snippet}
	</Modal>
{/if}

<style>
	.page {
		display: flex;
		flex-direction: column;
		gap: 24px;
	}
	.layout {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 16px;
		align-items: start;
	}
	.col {
		display: flex;
		flex-direction: column;
		gap: 16px;
	}
	.fields,
	.pw-form {
		display: flex;
		flex-direction: column;
		gap: 16px;
	}
	.pw-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		padding-top: 16px;
		border-top: 1px solid var(--border-default);
	}
	.pw-text {
		display: flex;
		flex-direction: column;
		gap: 2px;
	}
	.group {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}
	.chips {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}
	.chip {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		height: 36px;
		padding: 0 14px;
		border-radius: 999px;
		border: 1px solid var(--border-default);
		background: var(--bg-surface);
		font-size: 13px;
		font-weight: 500;
		color: var(--text-secondary);
		transition:
			border-color 0.15s ease,
			background 0.15s ease,
			color 0.15s ease;
	}
	.chip:hover {
		border-color: var(--border-strong);
		color: var(--text-primary);
	}
	.chip[aria-checked='true'] {
		border-color: var(--text-primary);
		background: var(--bg-subtle);
		color: var(--text-primary);
	}
	.swatches {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
	}
	.swatch {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 32px;
		height: 32px;
		border-radius: 50%;
		background: var(--swatch);
		color: #fff;
		box-shadow: 0 0 0 2px var(--bg-surface), 0 0 0 3px transparent;
		transition:
			box-shadow 0.15s ease,
			transform 0.15s ease;
	}
	.swatch:hover {
		transform: scale(1.06);
	}
	.swatch[aria-checked='true'] {
		box-shadow: 0 0 0 2px var(--bg-surface), 0 0 0 4px var(--swatch);
	}
	/* Rainbow until a custom color is chosen, then that color. */
	.swatch.custom:not(.chosen) {
		background: conic-gradient(#f43f5e, #f59e0b, #22c55e, #14b8a6, #3b82f6, #8b5cf6, #d946ef, #f43f5e);
	}
	.toggles {
		display: flex;
		flex-direction: column;
		gap: 16px;
	}
	.pair {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 16px;
	}
	@media (max-width: 960px) {
		.layout {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	@media (max-width: 560px) {
		.pair {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
