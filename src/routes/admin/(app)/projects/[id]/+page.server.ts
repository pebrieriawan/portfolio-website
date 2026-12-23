import { error, redirect } from '@sveltejs/kit';
import { getProject, updateProject } from '#lib/server/projects.ts';
import { readProjectForm } from '#lib/server/project-form.ts';
import { iconSvg } from '#lib/server/icons.ts';
import { deleteFile } from '#lib/server/files.ts';
import { readId } from '#lib/server/http.ts';

export async function load({ params }) {
	const project = await getProject(readId(params.id));
	if (!project) error(404, 'Project not found');
	return { project: { ...project, iconSvg: iconSvg(project.icon) } };
}

export const actions = {
	default: async ({ request, params }) => {
		const project = await getProject(readId(params.id));
		if (!project) error(404, 'Project not found');
		const { input, error: invalid } = await readProjectForm(await request.formData(), project);
		if (invalid) return invalid;
		await updateProject(project.id, input);
		// An uploaded icon that was replaced is no longer needed.
		if (project.icon !== input.icon && project.icon.startsWith('file:')) await deleteFile(project.icon.slice(5));
		redirect(303, '/admin/projects');
	}
};
