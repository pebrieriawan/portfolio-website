import type { SectionSettings } from '#lib/types.ts';

/** The links in the top bar and the phone menu. Each id is the id of a section on the home page. */
export function navLinks(sections: SectionSettings) {
	return [
		{ id: 'tech-stack', label: 'Tech stack', show: sections.techStack },
		{ id: 'projects', label: 'Projects', show: sections.projects },
		{ id: 'contact', label: 'Contact', show: sections.contact }
	].filter((l) => l.show);
}
