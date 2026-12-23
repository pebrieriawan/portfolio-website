import { redirect } from '@sveltejs/kit';
import { createProject } from '#lib/server/projects.ts';
import { readProjectForm } from '#lib/server/project-form.ts';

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

export function load() {
	return { values: blank };
}

export const actions = {
	default: async ({ request }) => {
		const { input, error } = await readProjectForm(await request.formData());
		if (error) return error;
		await createProject(input);
		redirect(303, '/admin/projects');
	}
};
