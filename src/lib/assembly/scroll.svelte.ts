import { stages } from '$lib/data/assembly';
import { startReveals } from './reveals';

/**
 * Shared assembly progress. stage[i] goes 0 → 1 as section i scrolls into place;
 * the 3D scene reads it every frame, the nav reads `active`.
 */
export const assembly = $state({
	stage: stages.map(() => 0),
	active: -1, // index of the stage currently seating, -1 in the hero
	reducedMotion: false,
	page: 0 // 0..1, overall scroll progress through the page
});

/**
 * Start smooth scrolling and bind each section's scroll range to its stage.
 * Returns a cleanup function.
 *
 * With reduced motion there is no smooth scroll and no scrub: a part is either
 * seated or not, flipping once its section reaches the middle of the screen.
 */
export async function startScrollAssembly(): Promise<() => void> {
	const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	assembly.reducedMotion = reduced;

	const sections = stages.map((s) => document.getElementById(s.sectionId));

	if (reduced) {
		const observer = new IntersectionObserver(
			() => {
				const mid = window.innerHeight / 2;
				sections.forEach((el, i) => {
					if (!el) return;
					assembly.stage[i] = el.getBoundingClientRect().top < mid ? 1 : 0;
				});
				assembly.active = assembly.stage.lastIndexOf(1);
			},
			{ threshold: [0, 0.25, 0.5, 0.75, 1] }
		);
		sections.forEach((el) => el && observer.observe(el));
		return () => observer.disconnect();
	}

	const [{ default: Lenis }, { gsap }, { ScrollTrigger }] = await Promise.all([
		import('lenis'),
		import('gsap'),
		import('gsap/ScrollTrigger')
	]);
	gsap.registerPlugin(ScrollTrigger);

	const lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
	lenis.on('scroll', ScrollTrigger.update);
	const tick = (time: number) => lenis.raf(time * 1000);
	gsap.ticker.add(tick);
	gsap.ticker.lagSmoothing(0);

	// Anchor links go through Lenis so they glide instead of jumping.
	const onClick = (e: MouseEvent) => {
		const link = (e.target as HTMLElement).closest('a[href^="#"]');
		if (!link) return;
		const id = link.getAttribute('href')!.slice(1);
		const el = id ? document.getElementById(id) : null;
		if (!el && id !== 'top') return;
		e.preventDefault();
		lenis.scrollTo(el ?? 0, { offset: el ? -64 : 0, duration: 1.4 });
		history.pushState(null, '', `#${id}`);
	};
	document.addEventListener('click', onClick);

	const triggers = sections.map((el, i) =>
		el
			? ScrollTrigger.create({
					trigger: el,
					start: 'top 88%',
					// Each part travels across its whole section, so something is always
					// moving: it starts creeping as the section enters, ramps up, then seats
					// (the scene eases each stage with smootherstep). The last stage is a
					// sequence and runs to the very bottom of the page.
					end: i === sections.length - 1 ? 'bottom bottom' : 'bottom 75%',
					scrub: true,
					onUpdate: (self) => {
						assembly.stage[i] = self.progress;
						assembly.active = assembly.stage.findLastIndex((v) => v > 0.02);
					}
				})
			: null
	);

	const pageTrigger = ScrollTrigger.create({
		trigger: document.documentElement,
		start: 'top top',
		end: 'bottom bottom',
		onUpdate: (self) => (assembly.page = self.progress)
	});
	const stopReveals = startReveals(gsap, ScrollTrigger);

	return () => {
		stopReveals();
		pageTrigger.kill();
		triggers.forEach((t) => t?.kill());
		document.removeEventListener('click', onClick);
		gsap.ticker.remove(tick);
		lenis.destroy();
	};
}
