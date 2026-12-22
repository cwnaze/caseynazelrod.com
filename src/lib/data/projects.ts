export interface ProjectImage {
	src: string; // key resolved via src/lib/images.ts's resolveImage(), e.g. "projects/foo/1.png"
	alt: string; // required, meaningful alt text — not "screenshot"
	caption?: string; // optional caption shown in lightbox
}

export interface Project {
	slug: string; // unique, url-safe id, e.g. "civsail"
	title: string;
	summary: string; // short card-level description (1–2 sentences)
	description?: string; // longer copy, optional — shown if a project detail expansion exists
	techStack: string[]; // e.g. ["SvelteKit", "TypeScript", "PostgreSQL"]
	images: ProjectImage[]; // first image is used as the card thumbnail
	links?: {
		demo?: string; // a demo/staging deployment — rendered as "Live Demo"
		site?: string; // the real, live production site — rendered as "Visit Site"
		repo?: string;
		writeup?: string;
	};
	year: number | string; // required, shown on every card (e.g. 2025 or "2025 – Present" for ongoing work)
}
// No `featured` tier — every project renders equal-weight in one grid.

export const projects: Project[] = [
	{
		slug: 'civsail',
		title: 'CivSail',
		summary:
			'A hub for merchant mariners — ships, ports, tools, and career resources in one place.',
		description:
			'CivSail brings together the information merchant mariners otherwise have to dig for out of Facebook groups and ' +
			'ten-year-old PDFs: ship class guides, interactive port pages, MSC pay calculators and tools, and a professional network.',
		techStack: ['Next.js', 'TypeScript', 'Supabase'],
		images: [
			{
				src: 'projects/civsail/1.png',
				alt: 'CivSail landing page showing the "One hub for your life as a mariner" hero section'
			}
		],
		links: {
			site: 'https://civsail.com',
			repo: 'https://github.com/CIVSail/civsail-website'
		},
		year: '2025 – Present'
	},
	{
		slug: 'secretary',
		title: 'Secretary',
		summary:
			'A personal secretary for Claude Code — briefings, inbox, calendar, follow-ups and contacts, kept in an Obsidian vault.',
		description:
			'A Claude Code plugin that turns mail and calendar access into a daily routine: morning briefings, inbox triage, ' +
			"calendar planning, meeting notes, follow-ups and expenses, all stored as Markdown in the user's own vault. " +
			'Outbound actions are off by default and enforced by a hook on every tool call.',
		techStack: ['TypeScript', 'Node.js', 'Claude Code', 'Obsidian'],
		images: [
			{
				src: 'projects/secretary/1.png',
				alt: "Secretary dashboard's Today page showing a day dial of calendar blocks, the current block, and the morning briefing"
			}
		],
		links: {
			repo: 'https://github.com/cwnaze/claude-secretary'
		},
		year: '2026 – Present'
	},
	{
		slug: 'engram',
		title: 'engram',
		summary:
			'Turns an Obsidian vault into narrated, animated lessons with guided practice and spaced repetition.',
		description:
			'engram generates a lesson from any note: a narrated motion-graphics video with prediction prompts and quick checks, ' +
			'guided step-by-step problems with tiered hints, then SM-2 spaced-repetition review across every lesson.',
		techStack: ['Python', 'JavaScript', 'Claude API'],
		images: [
			{
				src: 'projects/engram/1.png',
				alt: 'engram banner with the tagline "See it. Do it. Remember it." over sketches of a vector, a tree, and a curve'
			}
		],
		links: {
			repo: 'https://github.com/cwnaze/engram'
		},
		year: '2026 – Present'
	}
];
