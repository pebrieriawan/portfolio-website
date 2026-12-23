import { error, json } from '@sveltejs/kit';
import { deleteProject, getProject } from '#lib/server/projects.ts';
import { deleteFile } from '#lib/server/files.ts';
import { readId } from '#lib/server/http.ts';

/** Deletes a project, with its uploaded icon. */
export async function DELETE({ params }) {
	const project = await getProject(readId(params.id));
	if (!project) error(404, 'Project not found');
	await deleteProject(project.id);
	if (project.icon.startsWith('file:')) await deleteFile(project.icon.slice(5));
	return json({ ok: true });
}
