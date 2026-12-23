import { error, json } from '@sveltejs/kit';
import { linkConflict, listSocialLinks, removeSocialLink, updateSocialLink } from '#lib/server/social.ts';
import { iconExists, iconSvg } from '#lib/server/icons.ts';
import { readId } from '#lib/server/http.ts';
import { linkError, normalizeLink, platformById, sameLink } from '#lib/platforms.ts';

/** Changes a link. Only the fields that are sent change. */
export async function PATCH({ params, request }) {
	const id = readId(params.id);
	const links = await listSocialLinks();
	const link = links.find((l) => l.id === id);
	if (!link) error(404, 'Link not found');
	const body = ((await request.json().catch(() => null)) ?? {}) as Record<string, unknown>;
	const changes: Parameters<typeof updateSocialLink>[1] = {};
	// The Edit link form can change the type too; the link is then checked against the new type.
	const platform = platformById(body.platform !== undefined ? String(body.platform) : link.platform);
	if (platform.id !== link.platform) changes.platform = platform.id;

	if (body.label !== undefined) {
		const label = String(body.label).trim().slice(0, 30);
		if (!label) error(400, 'Add a label.');
		changes.label = label;
	}
	if (body.url !== undefined || changes.platform) {
		const url = normalizeLink(String(body.url ?? link.url));
		const problem = linkError(url, platform);
		if (problem) error(400, problem);
		// Only a change is checked, so duplicates from before this rule can still be edited.
		const conflict = linkConflict(links, { platform: changes.platform ?? '', url }, id);
		if (conflict && (changes.platform || !sameLink(url, link.url))) error(400, conflict);
		changes.url = url;
	}
	if (body.icon !== undefined) {
		const icon = String(body.icon);
		if (!iconExists(icon)) error(400, 'Pick a logo.');
		changes.icon = icon;
	}
	if (body.visible !== undefined) changes.visible = Boolean(body.visible);

	await updateSocialLink(id, changes);
	return json({ ok: true, ...changes, iconSvg: changes.icon ? iconSvg(changes.icon) : undefined });
}

export async function DELETE({ params }) {
	await removeSocialLink(readId(params.id));
	return json({ ok: true });
}
