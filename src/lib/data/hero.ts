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
	lead: 'A Computer Science student at the University of Florida with an international competition record in offensive and defensive security. Outside of work, I build and ship my own software.',
	resumeUrl: '/resume.pdf',
	githubUrl: 'https://github.com/cwnaze',
	linkedinUrl: 'https://linkedin.com/in/casey-nazelrod'
};
