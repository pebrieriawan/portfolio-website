import type { SectionSettings } from '#lib/types.ts';

export function navLinks(sections: SectionSettings) {
	return [
		{ id: 'tech-stack', label: 'Tech stack', show: sections.techStack },
		{ id: 'projects', label: 'Projects', show: sections.projects },
		{ id: 'contact', label: 'Contact', show: sections.contact }
	].filter((l) => l.show);
}
