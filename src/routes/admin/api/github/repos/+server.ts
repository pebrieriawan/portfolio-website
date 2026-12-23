import { json } from '@sveltejs/kit';
import { GitHubError, githubUsername, listRepos } from '#lib/server/github.ts';
import { importedRepoIds, projectUrls } from '#lib/server/projects.ts';

export async function GET({ url }) {
	const username = await githubUsername();
	if (!username) {
		return json(
			{ message: 'Add your GitHub link under Social links (or set GITHUB_USERNAME) to import repositories.' },
			{ status: 400 }
		);
	}
	try {
		const [repos, ids, urls] = await Promise.all([
			listRepos(username, { refresh: url.searchParams.has('refresh') }),
			importedRepoIds(),
			projectUrls()
		]);
		return json({
			username,
			repos: repos.map((r) => ({
				...r,
				imported: ids.has(r.id) || urls.has(r.htmlUrl.toLowerCase())
			}))
		});
	} catch (err) {
		if (err instanceof GitHubError) return json({ message: err.message }, { status: 502 });
		throw err;
	}
}
