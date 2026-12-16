<script lang="ts">
	import Icon from '#lib/components/Icon.svelte';
	import type { SocialLink } from '#lib/types.ts';

	let { link }: { link: SocialLink & { iconSvg: string | null } } = $props();
	const external = $derived(/^https?:/i.test(link.url));
</script>

<a
	class="pill"
	href={link.url}
	target={external ? '_blank' : undefined}
	rel={external ? 'noopener noreferrer' : undefined}
>
	<Icon icon={link.icon} svg={link.iconSvg} size={16} />
	<span>{link.label}</span>
</a>

<style>
	.pill {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		height: 32px;
		padding: 0 12px;
		border-radius: 16px;
		background: var(--bg-subtle);
		border: 1px solid transparent;
		font-size: 13px;
		font-weight: 500;
		line-height: 1.6;
		color: var(--text-primary);
		transition:
			border-color 0.15s ease,
			transform 0.15s ease;
	}
	.pill:hover {
		border-color: var(--border-strong);
		transform: translateY(-1px);
	}
</style>
