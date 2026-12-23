import { redirect } from '@sveltejs/kit';
import { createProject, importedRepoIds } from '#lib/server/projects.ts';
import { readProjectForm } from '#lib/server/project-form.ts';
import { GitHubError, githubUsername, listRepos, type Repo } from '#lib/server/github.ts';

/** Repo ids waiting to be reviewed, from ?repos=1,2,3 (the GitHub import). */
function queue(url: URL) {
	return (url.searchParams.get('repos') ?? '')
		.split(',')
		.map(Number)
		.filter((n) => Number.isInteger(n) && n > 0);
}

function nextUrl(rest: number[]) {
	return rest.length ? `/admin/projects/new?repos=${rest.join(',')}` : '/admin/projects';
}

const blank = {
	title: '',
	description: '',
	githubUrl: '',
	// Nothing chosen yet. Saved without one, the project gets the plain folder.
	icon: '',
	iconSvg: null as string | null,
	published: true,
	repoId: null as number | null
};

export async function load({ url }) {
	const ids = queue(url);
	if (!ids.length) return { values: blank, review: null };

	// Already saved, for example after going Back: on to the next one.
	if ((await importedRepoIds()).has(ids[0])) redirect(303, nextUrl(ids.slice(1)));

	let repo: Repo | undefined;
	let problem: string | null = null;
	try {
		const username = await githubUsername();
		if (username) repo = (await listRepos(username)).find((r) => r.id === ids[0]);
	} catch (err) {
		if (!(err instanceof GitHubError)) throw err;
		problem = err.message;
	}
	if (!repo && !problem) redirect(303, nextUrl(ids.slice(1)));

	return {
		values: repo
			? { ...blank, title: repo.name, description: repo.description, githubUrl: repo.htmlUrl, repoId: repo.id }
			: blank,
		review: { step: 1, total: ids.length, skipHref: nextUrl(ids.slice(1)), problem }
	};
}

export const actions = {
	default: async ({ request, url }) => {
		const { input, error } = await readProjectForm(await request.formData());
		if (error) return error;
		await createProject(input);
		// Without details from GitHub the form has no repo id: it was about the first one.
		const ids = queue(url);
		const done = input.repoId ?? ids[0];
		redirect(303, nextUrl(ids.filter((id) => id !== done)));
	}
};
