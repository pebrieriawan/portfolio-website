import { env } from './env';
import { listSocialLinks } from './social';

export interface Repo {
	id: number;
	name: string;
	description: string;
	htmlUrl: string;
	language: string | null;
	languageColor: string | null;
	updatedAt: string;
}

// Colors GitHub uses for common languages.
const LANGUAGE_COLORS: Record<string, string> = {
	JavaScript: '#f1e05a',
	TypeScript: '#3178c6',
	Python: '#3572A5',
	Java: '#b07219',
	Kotlin: '#A97BFF',
	PHP: '#4F5D95',
	Rust: '#dea584',
	Go: '#00ADD8',
	'C++': '#f34b7d',
	C: '#555555',
	'C#': '#178600',
	HTML: '#e34c26',
	CSS: '#663399',
	SCSS: '#c6538c',
	Svelte: '#ff3e00',
	Vue: '#41b883',
	Dart: '#00B4AB',
	Swift: '#F05138',
	Ruby: '#701516',
	Shell: '#89e051',
	Lua: '#000080',
	Blade: '#f7523f',
	'Jupyter Notebook': '#DA5B0B',
	Dockerfile: '#384d54',
	Astro: '#ff5a03'
};

/** A GitHub problem with a message that can be shown as it is. */
export class GitHubError extends Error {}

/** The GitHub account to import from: GITHUB_USERNAME, or the GitHub social link. */
export async function githubUsername(): Promise<string | null> {
	if (env.githubUsername) return env.githubUsername;
	const links = await listSocialLinks();
	for (const link of links) {
		const m = link.url.match(/^https?:\/\/(?:www\.)?github\.com\/([A-Za-z0-9-]{1,39})\/?$/);
		if (m) return m[1];
	}
	return null;
}

const cache = new Map<string, { at: number; repos: Repo[] }>();
/** Opening the import again within 5 minutes doesn't ask GitHub again. */
const TTL = 5 * 60 * 1000;

interface ApiRepo {
	id: number;
	name: string;
	description: string | null;
	html_url: string;
	language: string | null;
	updated_at: string;
	pushed_at: string | null;
	fork: boolean;
	archived: boolean;
	size: number;
	private: boolean;
}

/**
 * Public repositories of a user, newest first. Forks, archived and empty
 * repos, and the profile README repo (named like the user) are left out.
 */
export async function listRepos(username: string, opts: { refresh?: boolean } = {}): Promise<Repo[]> {
	const key = username.toLowerCase();
	const hit = cache.get(key);
	if (hit && !opts.refresh && Date.now() - hit.at < TTL) return hit.repos;

	const headers: Record<string, string> = {
		accept: 'application/vnd.github+json',
		'x-github-api-version': '2022-11-28',
		'user-agent': 'portfolio-website'
	};
	if (env.githubToken) headers.authorization = `Bearer ${env.githubToken}`;

	const all: ApiRepo[] = [];
	for (let page = 1; page <= 5; page++) {
		const url = `https://api.github.com/users/${encodeURIComponent(username)}/repos?type=owner&sort=updated&per_page=100&page=${page}`;
		let res: Response;
		try {
			res = await fetch(url, { headers, signal: AbortSignal.timeout(10_000) });
		} catch {
			throw new GitHubError("Couldn't reach GitHub. Check your connection and try again.");
		}
		if (res.status === 401) throw new GitHubError("GitHub didn't accept the GITHUB_TOKEN. Check it, or remove it.");
		if (res.status === 404) throw new GitHubError(`GitHub has no user named @${username}.`);
		if (res.status === 403 || res.status === 429) {
			throw new GitHubError('GitHub is limiting requests right now. Try again in a few minutes, or add a GITHUB_TOKEN.');
		}
		if (!res.ok) throw new GitHubError(`GitHub answered with an error (${res.status}). Try again.`);
		const batch = (await res.json()) as ApiRepo[];
		all.push(...batch);
		if (batch.length < 100) break;
	}

	const repos = all
		.filter((r) => !r.private && !r.fork && !r.archived && r.size > 0 && r.name.toLowerCase() !== key)
		.map((r) => ({
			id: r.id,
			name: r.name,
			description: (r.description ?? '').trim(),
			htmlUrl: r.html_url,
			language: r.language,
			languageColor: r.language ? (LANGUAGE_COLORS[r.language] ?? '#8b949e') : null,
			updatedAt: r.pushed_at ?? r.updated_at
		}))
		.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

	cache.set(key, { at: Date.now(), repos });
	return repos;
}
