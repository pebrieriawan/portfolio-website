import type { Row } from '@libsql/client';
import type { Project } from '#lib/types.ts';
import { db, now } from './db';

const toProject = (r: Row): Project => ({
	id: Number(r.id),
	title: String(r.title),
	description: String(r.description),
	githubUrl: String(r.github_url),
	icon: String(r.icon),
	published: Number(r.published) === 1,
	position: Number(r.position),
	repoId: r.repo_id == null ? null : Number(r.repo_id),
	createdAt: String(r.created_at),
	updatedAt: String(r.updated_at)
});

export async function listProjects(opts: { publishedOnly?: boolean } = {}): Promise<Project[]> {
	const where = opts.publishedOnly ? 'WHERE published = 1' : '';
	const { rows } = await (await db()).execute(`SELECT * FROM projects ${where} ORDER BY position, id`);
	return rows.map(toProject);
}

export async function getProject(id: number): Promise<Project | null> {
	const { rows } = await (await db()).execute({ sql: 'SELECT * FROM projects WHERE id = ?', args: [id] });
	return rows[0] ? toProject(rows[0]) : null;
}

export type ProjectInput = Pick<Project, 'title' | 'description' | 'githubUrl' | 'icon' | 'published'> & {
	repoId?: number | null;
};

export async function createProject(input: ProjectInput): Promise<number> {
	const c = await db();
	const t = now();
	const res = await c.execute({
		sql: `INSERT INTO projects (title, description, github_url, icon, published, position, repo_id, created_at, updated_at)
		      VALUES (?, ?, ?, ?, ?, (SELECT COALESCE(MAX(position), -1) + 1 FROM projects), ?, ?, ?)`,
		args: [input.title, input.description, input.githubUrl, input.icon, input.published ? 1 : 0, input.repoId ?? null, t, t]
	});
	return Number(res.lastInsertRowid);
}

export async function updateProject(id: number, input: ProjectInput) {
	await (await db()).execute({
		sql: `UPDATE projects SET title = ?, description = ?, github_url = ?, icon = ?, published = ?, updated_at = ? WHERE id = ?`,
		args: [input.title, input.description, input.githubUrl, input.icon, input.published ? 1 : 0, now(), id]
	});
}

export async function deleteProject(id: number) {
	await (await db()).execute({ sql: 'DELETE FROM projects WHERE id = ?', args: [id] });
}

export async function reorderProjects(ids: number[]) {
	await (await db()).batch(
		ids.map((id, i) => ({ sql: 'UPDATE projects SET position = ? WHERE id = ?', args: [i, id] })),
		'write'
	);
}

/** GitHub ids of the repositories that were imported, to mark them in the import window. */
export async function importedRepoIds(): Promise<Set<number>> {
	const { rows } = await (await db()).execute('SELECT repo_id FROM projects');
	return new Set(rows.filter((r) => r.repo_id != null).map((r) => Number(r.repo_id)));
}

/** One way to write a repository link, to compare them: "github.com/name/repo". */
export const repoKey = (url: string) =>
	url
		.toLowerCase()
		.replace(/^https?:\/\/(www\.)?/, '')
		.replace(/(\.git)?\/*$/, '');

/** Every project link as a repoKey(), to recognise repositories that were added by hand. */
export async function projectUrls(): Promise<Set<string>> {
	const { rows } = await (await db()).execute('SELECT github_url FROM projects');
	return new Set(rows.map((r) => repoKey(String(r.github_url))));
}

/** Whether the site has any project to show. */
export async function hasProjects(): Promise<boolean> {
	const { rows } = await (await db()).execute('SELECT 1 FROM projects WHERE published = 1 LIMIT 1');
	return rows.length > 0;
}
