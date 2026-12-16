import { redirect } from '@sveltejs/kit';
import { createProject } from '#lib/server/projects.ts';
import { readProjectForm } from '#lib/server/project-form.ts';
import { iconSvg } from '#lib/server/icons.ts';

export async function load() {
	return {
		values: {
			title: '',
			description: '',
			githubUrl: 'https://github.com/',
			icon: 'fc:folder',
			iconSvg: iconSvg('fc:folder'),
			published: true,
			repoId: null as number | null
		}
	};
}

export const actions = {
	default: async ({ request }) => {
		const { input, error } = readProjectForm(await request.formData());
		if (error) return error;
		await createProject(input);
		redirect(303, '/admin/projects');
	}
};
