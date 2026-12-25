<script lang="ts">
	// Three-step delete, like GitHub's: start, read what goes, then type the name.
	import { onMount, tick } from 'svelte';
	import { fade, scale } from 'svelte/transition';
	import { cubicOut } from 'svelte/easing';
	import Icon from '#lib/components/Icon.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import { copyText } from '#lib/copy.ts';
	import { isGithubUrl } from '#lib/project-source.ts';
	import X from '#lib/components/icons/X.svelte';
	import Eye from '#lib/components/icons/Eye.svelte';
	import Github from '#lib/components/icons/Github.svelte';
	import Globe from '@lucide/svelte/icons/globe';
	import AlertTriangle from '#lib/components/icons/AlertTriangle.svelte';
	import Copy from '#lib/components/icons/Copy.svelte';
	import Check from '#lib/components/icons/Check.svelte';
	import Trash from '#lib/components/icons/Trash.svelte';

	interface Props {
		project: { title: string; icon: string; iconSvg?: string | null; githubUrl: string; published: boolean };
		deleting?: boolean;
		onconfirm: () => void;
		onclose: () => void;
	}
	let { project, deleting = false, onconfirm, onclose }: Props = $props();

	const uid = $props.id();
	let step = $state<'start' | 'read' | 'type'>('start');
	let typed = $state('');
	let copied = $state(false);
	let panel: HTMLDivElement;
	let field = $state<HTMLTextAreaElement>();
	let bodyHeight = $state(0);

	const name = $derived(project.title);
	const linked = $derived(project.githubUrl.trim() !== '');
	const github = $derived(isGithubUrl(project.githubUrl));
	const matched = $derived(typed.trim() === name);

	onMount(() => {
		const prevFocus = document.activeElement as HTMLElement | null;
		const prevOverflow = document.body.style.overflow;
		document.body.style.overflow = 'hidden';
		panel.querySelector<HTMLElement>('[data-autofocus]')?.focus();
		return () => {
			document.body.style.overflow = prevOverflow;
			prevFocus?.focus?.();
		};
	});

	async function go(next: 'read' | 'type') {
		step = next;
		await tick();
		if (next === 'type') field?.focus();
		else panel.querySelector<HTMLElement>('[data-autofocus]')?.focus();
	}

	function oninput(e: Event) {
		const el = e.currentTarget as HTMLTextAreaElement;
		// The name is one line, so drop any pasted line breaks.
		typed = el.value.replace(/\s*\n\s*/g, ' ');
		if (el.value !== typed) el.value = typed;
		el.style.height = 'auto';
		el.style.height = `${el.scrollHeight + 2}px`;
	}

	function onfieldkey(e: KeyboardEvent) {
		if (e.key !== 'Enter') return;
		e.preventDefault();
		if (matched && !deleting) onconfirm();
	}

	let copyTimer: ReturnType<typeof setTimeout>;
	async function copyName() {
		try {
			await copyText(name);
			copied = true;
			clearTimeout(copyTimer);
			copyTimer = setTimeout(() => (copied = false), 1500);
		} catch {
			field?.focus();
		}
	}

	function onkeydown(e: KeyboardEvent) {
		if (e.key === 'Escape') {
			e.stopPropagation();
			onclose();
			return;
		}
		if (e.key !== 'Tab') return;
		// Keep keyboard focus inside the dialog.
		const items = [...panel.querySelectorAll<HTMLElement>('button:not([disabled]), textarea, [tabindex]:not([tabindex="-1"])')];
		if (!items.length) return;
		const first = items[0];
		const last = items[items.length - 1];
		if (e.shiftKey && document.activeElement === first) {
			e.preventDefault();
			last.focus();
		} else if (!e.shiftKey && document.activeElement === last) {
			e.preventDefault();
			first.focus();
		}
	}
	// A button that is disabled or removed after a click drops the focus to the page:
	// Escape still closes the window and Tab goes back into it.
	function onpagekey(e: KeyboardEvent) {
		if (document.activeElement && document.activeElement !== document.body) return;
		if (e.key === 'Escape') onclose();
		else if (e.key === 'Tab') (e.preventDefault(), panel.focus());
	}
</script>

<svelte:window onkeydown={onpagekey} />

<div class="scrim" transition:fade={{ duration: 150 }} onclick={onclose} aria-hidden="true"></div>
<div class="top">
	<div
		bind:this={panel}
		class="panel"
		role="dialog"
		aria-modal="true"
		aria-labelledby="{uid}-title"
		tabindex="-1"
		{onkeydown}
		transition:scale={{ start: 0.96, duration: 180, easing: cubicOut }}
	>
		<header class="head">
			<h2 id="{uid}-title">Delete {name}</h2>
			<Button variant="ghost" iconOnly aria-label="Close" onclick={onclose}><X size={18} /></Button>
		</header>

		<section class="project">
			<Icon icon={project.icon} svg={project.iconSvg} size={48} />
			<p class="name">{name}</p>
			<div class="meta">
				<span><Eye size={14} />{project.published ? 'Visible' : 'Hidden'}</span>
				{#if github}
					<span><Github size={14} />Linked repo</span>
				{:else if linked}
					<span><Globe size={14} strokeWidth={1.67} />Linked website</span>
				{/if}
			</div>
		</section>

		<div class="steps" style:height={bodyHeight ? `${bodyHeight}px` : undefined}>
			<div bind:offsetHeight={bodyHeight}>
				{#key step}
					<div in:fade={{ duration: 200, easing: cubicOut }}>
						{#if step === 'start'}
							<div class="act">
								<Button block data-autofocus onclick={() => go('read')}>I want to delete this project</Button>
							</div>
						{:else if step === 'read'}
							<div class="read">
								<p class="warn"><AlertTriangle size={16} />Read this before you go on.</p>
								<div class="rail">
									<p>
										This will permanently remove <strong>{name}</strong> from your site, along with its icon{linked
											? `, description, and ${github ? 'GitHub' : 'website'} link`
											: ' and description'}.
									</p>
									<p class="note">
										{#if linked}Your {github ? 'GitHub repository' : 'website'} stays as it is.{/if}
										Want to keep the project for later? Set it to Hidden instead.
									</p>
								</div>
							</div>
							<div class="act ruled">
								<Button block data-autofocus onclick={() => go('type')}>I have read and understand this</Button>
							</div>
						{:else}
							<div class="type">
								<p class="instr" id="{uid}-instr">
									Type <span class="chip"
										>{name}<button
											type="button"
											class="copy"
											aria-label={copied ? 'Copied' : 'Copy project name'}
											onclick={copyName}
											>{#if copied}<Check size={14} />{:else}<Copy size={14} />{/if}</button
										></span
									> to confirm
								</p>
								<div class="field" class:ok={matched}>
									<textarea
										bind:this={field}
										value={typed}
										rows="1"
										placeholder={name}
										aria-describedby="{uid}-instr"
										aria-label="Project name"
										autocomplete="off"
										autocapitalize="off"
										spellcheck="false"
										{oninput}
										onkeydown={onfieldkey}
									></textarea>
									{#if matched}<span class="tick" transition:fade={{ duration: 120 }}><Check size={16} /></span>{/if}
								</div>
								<div class="act bare">
									<Button variant="danger" block disabled={!matched} loading={deleting} onclick={onconfirm}>
										{#if !deleting}<Trash size={16} />{/if} Delete this project
									</Button>
								</div>
							</div>
						{/if}
					</div>
				{/key}
			</div>
		</div>
	</div>
</div>

<style>
	.scrim {
		position: fixed;
		inset: 0;
		z-index: 80;
		background: var(--scrim);
	}
	/* Top aligned, so the header stays put while the steps change height. */
	.top {
		position: fixed;
		inset: 0;
		z-index: 81;
		display: flex;
		justify-content: center;
		align-items: flex-start;
		padding: clamp(16px, 18vh, 192px) 16px 16px;
		pointer-events: none;
		overflow-y: auto;
	}
	@media (max-width: 760px) {
		.top {
			padding-top: max(16px, calc(50dvh - 152px));
		}
	}
	.panel {
		width: 100%;
		max-width: 440px;
		border-radius: 16px;
		background: var(--bg-surface);
		border: 1px solid var(--border-card);
		box-shadow: var(--shadow-pop);
		pointer-events: auto;
		outline: none;
		overflow: hidden;
	}
	.head {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 12px;
		padding: 14px 16px 14px 24px;
		border-bottom: 1px solid var(--border-default);
	}
	.head h2 {
		margin: 7px 0 0;
		font-size: 15px;
		font-weight: 600;
		line-height: 22px;
		overflow-wrap: anywhere;
	}
	.project {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 10px;
		padding: 24px;
		text-align: center;
		border-bottom: 1px solid var(--border-default);
	}
	.name {
		margin: 0;
		font-size: 20px;
		font-weight: 600;
		line-height: 28px;
		overflow-wrap: anywhere;
	}
	.meta {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 4px 16px;
		font-size: 12px;
		line-height: 18px;
		color: var(--text-secondary);
	}
	.meta span {
		display: inline-flex;
		align-items: center;
		gap: 6px;
	}
	.steps {
		overflow: hidden;
		transition: height 0.2s ease-out;
	}
	.act {
		padding: 16px 24px 20px;
	}
	.act.ruled {
		border-top: 1px solid var(--border-default);
	}
	.act.bare {
		padding: 0;
	}
	.act :global(.btn) {
		height: 40px;
	}
	.read {
		display: flex;
		flex-direction: column;
		gap: 16px;
		padding: 20px 24px;
	}
	.warn {
		display: flex;
		align-items: center;
		gap: 10px;
		margin: 0;
		padding: 12px 14px;
		border-radius: 8px;
		border: 1px solid color-mix(in srgb, var(--warning-text) 30%, transparent);
		background: color-mix(in srgb, var(--warning-text) 12%, var(--bg-surface));
		color: var(--warning-text);
		font-size: 13px;
		font-weight: 500;
		line-height: 20px;
	}
	.warn :global(svg) {
		flex: none;
	}
	.rail {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: 12px;
		padding-left: 20px;
	}
	.rail::before {
		content: '';
		position: absolute;
		left: 0;
		top: 6px;
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: var(--text-muted);
	}
	.rail::after {
		content: '';
		position: absolute;
		left: 3px;
		top: 18px;
		bottom: 0;
		width: 2px;
		background: var(--border-default);
	}
	.rail p {
		margin: 0;
		font-size: 13px;
		line-height: 21px;
		color: var(--text-secondary);
	}
	.rail strong {
		font-weight: 600;
		color: var(--text-primary);
	}
	.rail .note {
		font-size: 12px;
		line-height: 19px;
		color: var(--text-muted);
	}
	.type {
		display: flex;
		flex-direction: column;
		gap: 12px;
		padding: 20px 24px;
	}
	.instr {
		margin: 0;
		font-size: 13px;
		font-weight: 500;
		line-height: 32px;
		color: var(--text-secondary);
		overflow-wrap: anywhere;
	}
	/* Breaks across lines like inline code; every piece keeps its own box. */
	.chip {
		padding: 3px 8px;
		border: 1px solid var(--border-default);
		border-radius: 6px;
		background: var(--bg-subtle);
		color: var(--text-primary);
		font-weight: 600;
		-webkit-box-decoration-break: clone;
		box-decoration-break: clone;
	}
	.copy {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		margin-left: 6px;
		vertical-align: -2px;
		border-radius: 4px;
		color: var(--text-secondary);
		transition: color 0.15s ease;
	}
	.copy:hover {
		color: var(--text-primary);
	}
	.field {
		position: relative;
	}
	.field textarea {
		display: block;
		width: 100%;
		min-height: 40px;
		padding: 9px 36px 9px 12px;
		border: 1px solid var(--border-default);
		border-radius: 8px;
		background: var(--bg-surface);
		color: var(--text-primary);
		font: inherit;
		font-size: 13px;
		line-height: 20px;
		resize: none;
		overflow: hidden;
		outline: none;
		transition:
			border-color 0.15s ease,
			box-shadow 0.15s ease;
	}
	.field textarea::placeholder {
		color: var(--text-muted);
	}
	.field textarea:focus,
	.field.ok textarea {
		border-color: var(--accent);
		box-shadow: inset 0 0 0 0.5px var(--accent);
	}
	.tick {
		position: absolute;
		top: 12px;
		right: 12px;
		display: inline-flex;
		color: #16a34a;
	}
</style>
