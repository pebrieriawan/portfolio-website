import { fail } from '@sveltejs/kit';
import { getFileMeta } from './files';
import { iconExists } from './icons';
import type { ProjectInput } from './projects';
import type { Project } from '#lib/types.ts';

export const DESCRIPTION_LIMIT = 120;

/** An uploaded icon counts only while its file is there. */
const iconWorks = async (icon: string) =>
	icon.startsWith('file:') ? !!(await getFileMeta(icon.slice(5)))?.mime.startsWith('image/') : iconExists(icon);

/** A web address with a real host name and no spaces. */
function isWebLink(value: string) {
	if (!/^https?:\/\/[^\s/]\S*$/i.test(value) || !URL.canParse(value)) return false;
	return /^[^.]+(\.[^.]+)+$/.test(new URL(value).hostname);
}

/** Reads the form. When editing, only changed fields are sent; the others keep what's saved now. */
export async function readProjectForm(form: FormData, now?: Pick<Project, 'title' | 'description' | 'githubUrl' | 'icon' | 'published'>) {
	const get = (k: string, saved = '') => (form.has(k) ? String(form.get(k)).trim() : saved);
	const link = get('githubUrl', now?.githubUrl);
	const values = {
		title: get('title', now?.title),
		description: get('description', now?.description).replace(/\s+/g, ' '),
		// https is added when it was left out, so "github.com/name/repo" works too.
		githubUrl: /^[a-z][a-z0-9+.-]*:/i.test(link) || !link ? link : `https://${link}`,
		icon: get('icon', now?.icon) || 'fc:folder',
		published: form.has('published') || !now ? form.get('published') === 'on' : now.published,
		repoId: Number(get('repoId')) || null
	};
	const errors: Record<string, string> = {};
	if (!values.title) errors.title = 'Add a title.';
	else if (values.title.length > 80) errors.title = 'Keep it to 80 characters or fewer.';
	if (!values.githubUrl) errors.githubUrl = get('linkKind') === 'website' ? 'Add the website link.' : 'Add a GitHub link.';
	else if (!isWebLink(values.githubUrl)) errors.githubUrl = 'Enter a full link that starts with https://';
	if (!values.description) errors.description = 'Add a short description.';
	else if (values.description.length > DESCRIPTION_LIMIT)
		errors.description = `Keep it to ${DESCRIPTION_LIMIT} characters or fewer.`;
	if (!(await iconWorks(values.icon))) values.icon = now && (await iconWorks(now.icon)) ? now.icon : 'fc:folder';

	if (Object.keys(errors).length) return { error: fail(400, { errors, values }) };
	return { input: values satisfies ProjectInput };
}
