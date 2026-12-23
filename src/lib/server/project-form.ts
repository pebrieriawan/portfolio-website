import { fail } from '@sveltejs/kit';
import { iconExists } from './icons';
import type { ProjectInput } from './projects';

export const DESCRIPTION_LIMIT = 120;

export function readProjectForm(form: FormData) {
	const get = (k: string) => String(form.get(k) ?? '').trim();
	const values = {
		title: get('title'),
		description: get('description').replace(/\s+/g, ' '),
		// https is added when it was left out, so "github.com/name/repo" works too.
		githubUrl: /^[a-z][a-z0-9+.-]*:/i.test(get('githubUrl')) || !get('githubUrl') ? get('githubUrl') : `https://${get('githubUrl')}`,
		icon: get('icon') || 'fc:folder',
		published: form.get('published') === 'on',
		repoId: Number(get('repoId')) || null
	};
	const errors: Record<string, string> = {};
	if (!values.title) errors.title = 'Add a title.';
	else if (values.title.length > 80) errors.title = 'Keep it to 80 characters or fewer.';
	if (!values.githubUrl) errors.githubUrl = get('linkKind') === 'website' ? 'Add the website link.' : 'Add a GitHub link.';
	else if (!/^https?:\/\/\S+\.\S+/.test(values.githubUrl)) errors.githubUrl = 'Enter a full link that starts with https://';
	if (!values.description) errors.description = 'Add a short description.';
	else if (values.description.length > DESCRIPTION_LIMIT)
		errors.description = `Keep it to ${DESCRIPTION_LIMIT} characters or fewer.`;
	if (!iconExists(values.icon)) values.icon = 'fc:folder';

	if (Object.keys(errors).length) return { error: fail(400, { errors, values }) };
	return { input: values satisfies ProjectInput };
}
