<script lang="ts">
	import { enhance } from '$app/forms';
	import { untrack } from 'svelte';
	import Lock from '#lib/components/icons/Lock.svelte';
	import Logo from '#lib/components/Logo.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import TextField from '#lib/components/ui/TextField.svelte';
	import { problem } from '#lib/actions.ts';
	import { toast } from '#lib/toast.svelte.ts';

	let { data, form } = $props();
	let email = $state(untrack(() => form?.email ?? ''));
	let password = $state('');
	const errors = $derived<{ email?: string; password?: string }>(form?.errors ?? {});
	let submitting = $state(false);
</script>

<svelte:head>
	<title>Sign in to admin</title>
</svelte:head>

<main class="wrap">
	<form
		class="card"
		method="POST"
		novalidate
		use:enhance={() => {
			submitting = true;
			return async ({ result, update }) => {
				// Stay on this page, with what you typed, when the request didn't get through.
				if (result.type === 'error') toast(problem(result), 'error');
				else await update({ reset: false });
				// A missing email doesn't cost you the password you typed.
				if (result.type === 'failure' && (result.data?.errors as typeof errors)?.password) password = '';
				submitting = false;
			};
		}}
	>
		<Logo text={data.logoText} size={20} />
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
			<TextField
				label="Email"
				name="email"
				type="email"
				autocomplete="username"
				required
				bind:value={email}
				error={errors.email}
			/>
			<TextField
				label="Password"
				name="password"
				type="password"
				autocomplete="current-password"
				required
				bind:value={password}
				error={errors.password}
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
		gap: 6px;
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
