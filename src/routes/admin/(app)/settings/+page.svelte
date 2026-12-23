<script lang="ts">
	import type { Component } from 'svelte';
	import { enhance } from '$app/forms';
	import { untrack } from 'svelte';
	import Save from '#lib/components/icons/Save.svelte';
	import Lock from '#lib/components/icons/Lock.svelte';
	import Sun from '#lib/components/icons/Sun.svelte';
	import Moon from '#lib/components/icons/Moon.svelte';
	import Monitor from '@lucide/svelte/icons/monitor';
	import PageHeader from '#lib/components/admin/PageHeader.svelte';
	import SaveBar from '#lib/components/admin/SaveBar.svelte';
	import Card from '#lib/components/ui/Card.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import TextField from '#lib/components/ui/TextField.svelte';
	import Toggle from '#lib/components/ui/Toggle.svelte';
	import Modal from '#lib/components/ui/Modal.svelte';
	import UnsavedGuard from '#lib/components/ui/UnsavedGuard.svelte';
	import { problem } from '#lib/actions.ts';
	import { afterSave, onlyChanged } from '#lib/form-changes.ts';
	import { arrowKeys, showFirstError } from '#lib/focus.ts';
	import { useDefaultMode } from '#lib/theme.ts';
	import { toast } from '#lib/toast.svelte.ts';
	import ColorPicker from '#lib/components/admin/ColorPicker.svelte';
	import { applyAccent } from '#lib/accent.ts';
	import type { Accent, ThemeMode } from '#lib/types.ts';

	let { data } = $props();

	const pick = (d: Pick<typeof data, 'site' | 'theme' | 'sections' | 'adminEmail'>) => ({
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
	// The rainbow button always opens the color picker. The color chosen there gets its own swatch.
	let pickerButton = $state<HTMLButtonElement>();
	let pickerOpen = $state(false);

	const accents: { id: Exclude<Accent, 'custom'>; label: string; color: string }[] = [
		{ id: 'amber', label: 'Amber', color: '#f59e0b' },
		{ id: 'rose', label: 'Rose', color: '#f43f5e' },
		{ id: 'violet', label: 'Violet', color: '#8b5cf6' },
		{ id: 'blue', label: 'Blue', color: '#3b82f6' },
		{ id: 'green', label: 'Green', color: '#22c55e' }
	];

	// Change password: a window with its own form and errors.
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
	novalidate
	use:enhance={({ formData }) => {
		saving = true;
		// What's typed while this runs stays unsaved.
		const sent = $state.snapshot(values);
		onlyChanged(formData, sent, saved);
		return async ({ result, update }) => {
			saving = false;
			if (result.type === 'success') {
				errors = {};
				saved = pick(result.data?.saved as Parameters<typeof pick>[0]);
				values = afterSave(values, sent, $state.snapshot(saved));
				// Show the new accent and mode in the admin straight away.
				applyAccent(saved.theme.accent, saved.theme.customAccent);
				useDefaultMode(saved.theme.defaultMode);
				toast('Changes saved');
				await update({ reset: false, invalidateAll: true });
			} else if (result.type === 'failure') {
				errors = (result.data?.errors as Record<string, string>) ?? {};
				toast('Check the fields marked in red.', 'error');
				showFirstError();
			} else {
				toast(problem(result), 'error');
			}
		};
	}}
>
	<PageHeader title="Settings" subtitle="Manage how your site looks and your admin account.">
		{#snippet actions()}
			<Button type="submit" variant="primary" class="hide-phone" disabled={!dirty} loading={saving}>
				{#if !saving}<Save size={16} />{/if}
				{saving ? 'Saving...' : 'Save changes'}
			</Button>
		{/snippet}
	</PageHeader>

	<div class="layout">
		<div class="column">
			<Card title="Site" description="Shown in the browser tab and in search results." gap={20}>
				<div class="fields">
					<TextField
						label="Site title"
						name="title"
						limit={70}
						quietLimit
						bind:value={values.site.title}
						error={errors.title}
						oninput={() => delete errors.title}
					/>
					<TextField
						label="Site description"
						name="description"
						multiline
						limit={160}
						bind:value={values.site.description}
						error={errors.description}
						oninput={() => delete errors.description}
					/>
				</div>
			</Card>

			<Card title="Header" description="The bar at the top of every page." gap={20}>
				<div class="fields">
					<TextField
						label="Logo text"
						name="logoText"
						limit={6}
						quietLimit
						bind:value={values.site.logoText}
						error={errors.logoText}
						oninput={() => delete errors.logoText}
					/>
					<Toggle
						label="Show logo"
						description="The logo at the top left."
						name="showLogo"
						bind:checked={values.theme.showLogo}
					/>
					<Toggle
						label="Show menu links"
						description="Shows Tech stack, Projects and Contact in the top bar."
						name="showMenuLinks"
						bind:checked={values.theme.showMenuLinks}
					/>
				</div>
			</Card>

			<Card title="Sections" description="Turn parts of the home page on or off." gap={20}>
				<div class="toggles">
					<Toggle label="Tech stack" name="techStack" bind:checked={values.sections.techStack} />
					<Toggle label="Projects" name="projects" bind:checked={values.sections.projects} />
					<Toggle label="Find me on" name="findMe" bind:checked={values.sections.findMe} />
					<Toggle label="Get in touch" name="contact" bind:checked={values.sections.contact} />
				</div>
			</Card>
		</div>
		<div class="column">
			<Card title="Theme" description="How your site looks." gap={20}>
				<div class="fields">
					<div class="group">
						<span class="t-small-medium" id="accent-label">Accent color</span>
						<div class="swatches">
							<div class="colors" role="radiogroup" aria-labelledby="accent-label" {@attach arrowKeys}>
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
									></button>
								{/each}
								{#if values.theme.customAccent}
									<button
										type="button"
										role="radio"
										class="swatch"
										style:--swatch={values.theme.customAccent}
										aria-checked={values.theme.accent === 'custom'}
										aria-label="Your color {values.theme.customAccent.toUpperCase()}"
										title="Your color"
										onclick={() => (values.theme.accent = 'custom')}
									></button>
								{/if}
							</div>
							<button
								bind:this={pickerButton}
								type="button"
								class="swatch rainbow"
								aria-label="Choose a custom color"
								aria-haspopup="dialog"
								aria-expanded={pickerOpen}
								title="Choose a custom color"
								onclick={() => (pickerOpen = !pickerOpen)}
							></button>
						</div>
						{#if pickerOpen && pickerButton}
							<ColorPicker
								anchor={pickerButton}
								value={values.theme.customAccent || '#0d9488'}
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
					</div>
					<div class="group">
						<span class="t-small-medium" id="mode-label">Default mode</span>
						<div class="chips" role="radiogroup" aria-labelledby="mode-label" {@attach arrowKeys}>
							{#each modes as m (m.id)}
								<button
									type="button"
									role="radio"
									class="chip"
									aria-checked={values.theme.defaultMode === m.id}
									onclick={() => (values.theme.defaultMode = m.id)}
								>
									<m.icon size={14} strokeWidth={1.4} />
									{m.label}
								</button>
							{/each}
						</div>
						<input type="hidden" name="defaultMode" value={values.theme.defaultMode} />
					</div>
					<Toggle
						label="Show theme switch"
						description="Lets visitors switch between light and dark."
						name="showThemeSwitch"
						bind:checked={values.theme.showThemeSwitch}
					/>
				</div>
			</Card>

			<Card title="Footer" description="The line at the bottom of every page." gap={20}>
				<div class="fields">
					<div class="pair">
						<TextField
							label="Copyright name"
							name="copyrightName"
							limit={60}
							quietLimit
							bind:value={values.site.copyrightName}
							error={values.theme.showCopyright ? errors.copyrightName : null}
							oninput={() => delete errors.copyrightName}
						/>
						<TextField
							label="Footer note"
							name="footerNote"
							limit={80}
							quietLimit
							bind:value={values.site.footerNote}
							error={errors.footerNote}
							oninput={() => delete errors.footerNote}
						/>
					</div>
					<Toggle
						label="Show copyright"
						description="The copyright at the bottom left."
						name="showCopyright"
						bind:checked={values.theme.showCopyright}
					/>
					<Toggle
						label="Show footer note"
						description="The note at the bottom right."
						name="showFooterNote"
						bind:checked={values.theme.showFooterNote}
					/>
				</div>
			</Card>

			<Card title="Account" description="Your admin sign-in." gap={20}>
				<div class="fields">
					<TextField
						label="Sign-in email"
						name="email"
						type="email"
						autocomplete="username"
						bind:value={values.email}
						error={errors.email}
						oninput={() => delete errors.email}
					/>
					<Button block onclick={openPassword}><Lock size={16} /> Change password</Button>
				</div>
			</Card>
		</div>
	</div>

	<SaveBar show={dirty || saving}>
		<Button onclick={() => ((values = JSON.parse(JSON.stringify(saved))), (errors = {}))} disabled={saving}>Discard</Button>
		<Button type="submit" variant="primary" loading={saving}>
			{#if !saving}<Save size={16} />{/if}
			{saving ? 'Saving...' : 'Save changes'}
		</Button>
	</SaveBar>
</form>

{#if pwOpen}
	<Modal title="Change password" description="Your other devices will be signed out." onclose={() => (pwOpen = pwSaving)}>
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
						toast('Password updated');
					} else if (result.type === 'failure') {
						pwErrors = (result.data?.errors as Record<string, string>) ?? {};
						showFirstError();
					} else {
						toast(problem(result), 'error');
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
				oninput={() => delete pwErrors.current}
			/>
			<TextField
				label="New password"
				name="next"
				type="password"
				autocomplete="new-password"
				bind:value={pw.next}
				error={pwErrors.next}
				oninput={() => (delete pwErrors.next, delete pwErrors.confirm)}
				helper="At least 10 characters."
			/>
			<TextField
				label="Confirm new password"
				name="confirm"
				type="password"
				autocomplete="new-password"
				bind:value={pw.confirm}
				error={pwErrors.confirm}
				oninput={() => delete pwErrors.confirm}
			/>
		</form>
		{#snippet footer()}
			<Button onclick={() => (pwOpen = false)} disabled={pwSaving}>Cancel</Button>
			<Button type="submit" form="pw-form" variant="primary" loading={pwSaving}>Update password</Button>
		{/snippet}
	</Modal>
{/if}

<style>
	.page {
		display: flex;
		flex-direction: column;
		gap: inherit;
	}
	/* Three rows of two cards; each card is as tall as what it holds. */
	.layout {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 16px;
		align-items: start;
	}
	/* Each side stacks its own cards, so a taller card leaves no gap next to it. */
	.column {
		display: flex;
		flex-direction: column;
		gap: 16px;
		min-width: 0;
	}
	.fields {
		display: flex;
		flex-direction: column;
		gap: 20px;
	}
	.pw-form {
		display: flex;
		flex-direction: column;
		gap: 16px;
	}
	.group {
		display: flex;
		flex-direction: column;
		gap: 16px;
	}
	.chips {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}
	.chip {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		height: 32px;
		padding: 0 14px 0 12px;
		border-radius: 999px;
		border: 1px solid var(--border-default);
		background: var(--bg-surface);
		font-size: 13px;
		font-weight: 500;
		color: var(--text-secondary);
		transition:
			border-color 0.15s ease,
			background-color 0.15s ease,
			color 0.15s ease;
	}
	.chip:hover {
		border-color: var(--border-strong);
		color: var(--text-primary);
	}
	.chip[aria-checked='true'] {
		border-color: var(--bg-inverse);
		background: var(--bg-inverse);
		color: var(--text-inverse);
	}
	.swatches {
		display: flex;
		flex-wrap: wrap;
		gap: 12px;
		padding: 2px;
	}
	/* The colors wrap in the same row as the rainbow button. */
	.colors {
		display: contents;
	}
	.swatch {
		width: 28px;
		height: 28px;
		border-radius: 50%;
		background: var(--swatch);
		box-shadow: 0 0 0 0 var(--text-primary);
		transition:
			box-shadow 0.15s ease,
			transform 0.15s ease;
	}
	.swatch:hover {
		transform: scale(1.06);
	}
	.swatch[aria-checked='true'] {
		box-shadow: 0 0 0 2px var(--text-primary);
	}
	.swatch.rainbow {
		background: conic-gradient(#00f, #f0f, #f00, #ff0, #0f0, #0ff, #00f);
	}
	.toggles {
		display: flex;
		flex-direction: column;
		gap: 20px;
	}
	.pair {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 20px 16px;
	}
	@media (max-width: 960px) {
		/* One column: Site, Theme, Header, Footer, Sections, Account. */
		.layout {
			display: flex;
			flex-direction: column;
			align-items: stretch;
		}
		.column {
			display: contents;
		}
		.column > :global(:nth-child(2)) {
			order: 1;
		}
		.column > :global(:nth-child(3)) {
			order: 2;
		}
	}
	@media (max-width: 560px) {
		/* The three modes stay on one line. */
		.chips {
			flex-wrap: nowrap;
			gap: 6px;
		}
		.chip {
			gap: 5px;
			padding: 0 13px 0 11px;
			white-space: nowrap;
		}
		.pair {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	/* Small phones: tighter, so the three modes stay inside the card. */
	@media (max-width: 389px) {
		.chips {
			flex-wrap: wrap;
			gap: 6px;
		}
		.chip {
			gap: 5px;
			padding: 0 8px 0 7px;
		}
	}
</style>
