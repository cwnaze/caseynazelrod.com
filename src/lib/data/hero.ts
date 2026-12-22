export interface HeroContent {
	name: string;
	title: string; // e.g. "Security Engineer"
	org: string; // current employer, e.g. "Nori Robotics"
	lead: string; // one sentence under the name
	resumeUrl: string;
	githubUrl: string;
	linkedinUrl: string;
}

export const hero: HeroContent = {
	name: 'Casey Nazelrod',
	title: 'Security Engineer',
	org: 'Nori Robotics',
	lead: 'I secure systems for a living and build the tools I use to do it: a Computer Science student at the University of Florida with an international competition record in offensive and defensive security.',
	resumeUrl: '/resume.pdf',
	githubUrl: 'https://github.com/cwnaze',
	linkedinUrl: 'https://linkedin.com/in/casey-nazelrod'
};
