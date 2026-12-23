import { listProjects } from '#lib/server/projects.ts';
import { withIcons } from '#lib/server/icons.ts';

export async function load() {
	return { projects: withIcons(await listProjects()) };
}
