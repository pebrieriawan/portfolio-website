<script lang="ts">
	import { enhance } from '$app/forms';
	import { untrack } from 'svelte';
	import Lock from '#lib/components/icons/Lock.svelte';
	import Logo from '#lib/components/Logo.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import TextField from '#lib/components/ui/TextField.svelte';

	let { data, form } = $props();
	let email = $state(untrack(() => form?.email ?? ''));
	let password = $state('');
	let submitting = $state(false);
</script>

<svelte:head>
	<title>Sign in to admin</title>
</svelte:head>

<main class="wrap">
	<form
		class="card"
		method="POST"
		use:enhance={() => {
			submitting = true;
			return async ({ update }) => {
				await update({ reset: false });
				password = '';
				submitting = false;
			};
		}}
	>
		<Logo text={data.shortName} size={20} />
		<div class="head">
			<h1 class="t-h2">Sign in to admin</h1>
			<p class="t-small secondary">Manage everything on your portfolio site.</p>
		</div>

		{#if !data.ready}
			<p class="notice t-small">
				The admin account isn't set up yet. Add ADMIN_EMAIL and ADMIN_PASSWORD to your environment and restart the
				site.
			</p>
		{/if}

		<div class="fields">
			<TextField label="Email" name="email" type="email" autocomplete="username" required bind:value={email} />
			<TextField
				label="Password"
				name="password"
				type="password"
				autocomplete="current-password"
				required
				bind:value={password}
				error={form?.message ?? null}
			/>
		</div>

		<Button type="submit" variant="primary" block loading={submitting}>
			{#if !submitting}<Lock size={16} />{/if}
			{submitting ? 'Signing in...' : 'Sign in'}
		</Button>
	</form>
</main>

<style>
	.wrap {
		min-height: 100dvh;
		display: grid;
		place-items: center;
		padding: 24px 16px;
		background: var(--bg-page);
	}
	.card {
		width: 100%;
		max-width: 360px;
		display: flex;
		flex-direction: column;
		gap: 24px;
		padding: 32px 28px 28px;
		border-radius: 12px;
		background: var(--bg-surface);
		border: 1px solid var(--border-card);
		box-shadow: var(--shadow-card);
	}
	.head {
		display: flex;
		flex-direction: column;
		gap: 4px;
	}
	.fields {
		display: flex;
		flex-direction: column;
		gap: 16px;
	}
	.notice {
		padding: 10px 12px;
		border-radius: 8px;
		background: var(--accent-subtle);
		color: var(--text-primary);
	}
</style>
