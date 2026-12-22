import type { gsap as GSAP } from 'gsap';
import type { ScrollTrigger as ST } from 'gsap/ScrollTrigger';

/**
 * Load-in and scroll-in choreography. Each kind of content gets the move its
 * drafting-world counterpart would make: title-block rules ink in, names rise
 * from behind their rule, balloons draw their circle, table rows are ruled one
 * by one, screenshots scan down like a plotter, status marks are stamped.
 *
 * Everything is visible without JavaScript and under reduced motion; this only
 * runs when motion is allowed, and every tween clears its inline styles after.
 * Returns a cleanup that reverts all of it.
 */
export function startReveals(gsap: typeof GSAP, ScrollTrigger: typeof ST): () => void {
	const q = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) =>
		Array.from(root.querySelectorAll<T & HTMLElement>(sel));
	const onScroll = (trigger: Element, start = 'top 86%') => ({
		trigger,
		start,
		once: true
	});
	const clear = { clearProps: 'all' };

	const ctx = gsap.context(() => {
		// --- First viewport: one authored entrance, in reading order.
		const hero = gsap.timeline({ defaults: { ease: 'expo.out' }, delay: 0.15 });
		hero
			.from('.nav', { yPercent: -100, duration: 1, ...clear }, 0)
			.from('[data-hero="block"]', { clipPath: 'inset(0 100% 0 0)', duration: 1.2, ...clear }, 0.1)
			.from(
				'[data-hero="name"] .line > span',
				{ yPercent: 105, duration: 1.2, stagger: 0.12, ...clear },
				0.35
			)
			.from('[data-hero="role"]', { clipPath: 'inset(0 100% 0 0)', duration: 1, ...clear }, 0.65)
			.from(
				'[data-hero="lead"]',
				{ opacity: 0, y: 14, filter: 'blur(8px)', duration: 1.1, ...clear },
				0.8
			)
			.from(
				'[data-hero="actions"] > *',
				{ opacity: 0, y: 18, duration: 0.9, stagger: 0.08, ...clear },
				0.95
			)
			.from(
				'[data-hero="fields"] > div',
				{ opacity: 0, x: -14, duration: 0.8, stagger: 0.07, ...clear },
				1.05
			)
			.from('[data-hero="cue"]', { opacity: 0, duration: 1.2, ...clear }, 1.4);

		// --- Section heads: the balloon draws its circle, the title is inked across,
		// the part line tightens into place.
		for (const head of q('[data-reveal="head"]')) {
			gsap
				.timeline({ scrollTrigger: onScroll(head, 'top 82%'), defaults: { ease: 'expo.out' } })
				.from(head.querySelector('.balloon'), {
					clipPath: 'circle(0% at 50% 50%)',
					rotate: -90,
					duration: 0.9,
					...clear
				})
				.from(
					head.querySelector('.title'),
					{ clipPath: 'inset(0 100% 0 0)', x: -12, duration: 1.1, ...clear },
					0.2
				)
				.from(
					head.querySelector('.part'),
					{ opacity: 0, letterSpacing: '0.4em', duration: 1, ...clear },
					0.45
				);
		}

		// --- Prose: comes into focus as it rises.
		for (const p of q('[data-reveal="prose"]')) {
			gsap.from(p, {
				scrollTrigger: onScroll(p, 'top 90%'),
				opacity: 0,
				y: 20,
				filter: 'blur(6px)',
				duration: 1.1,
				ease: 'expo.out',
				...clear
			});
		}

		// --- Tables: rows are ruled in one after another; status marks are stamped.
		for (const table of q('[data-reveal="rows"]')) {
			const tl = gsap.timeline({ scrollTrigger: onScroll(table), defaults: { ease: 'expo.out' } });
			tl.from(table, { clipPath: 'inset(0 0 100% 0)', duration: 0.9, ...clear }).from(
				q('tbody tr', table),
				{ opacity: 0, x: -16, duration: 0.8, stagger: 0.07, ...clear },
				0.15
			);
			const stamps = q('.status', table);
			if (stamps.length)
				tl.from(
					stamps,
					{
						opacity: 0,
						scale: 1.7,
						rotate: -9,
						duration: 0.45,
						stagger: 0.12,
						ease: 'power4.out',
						...clear
					},
					0.55
				);
		}

		// --- The record: each entry rules in left to right and its year rolls up.
		for (const log of q('[data-reveal="log"]')) {
			for (const [i, li] of q('li', log).entries()) {
				const year = li.querySelector<HTMLElement>('[data-year]');
				const tl = gsap.timeline({
					scrollTrigger: onScroll(li, 'top 90%'),
					defaults: { ease: 'expo.out' }
				});
				tl.from(li, {
					clipPath: 'inset(0 100% 0 0)',
					duration: 1,
					delay: (i % 2) * 0.06,
					...clear
				});
				tl.from(li.querySelector('h3'), { y: 14, opacity: 0, duration: 0.9, ...clear }, 0.15);
				if (year) {
					const target = Number(year.dataset.year);
					const counter = { v: target - 3 };
					tl.to(
						counter,
						{
							v: target,
							duration: 0.9,
							ease: 'power3.out',
							onUpdate: () => (year.textContent = String(Math.round(counter.v))),
							onComplete: () => (year.textContent = String(target))
						},
						0
					);
				}
			}
		}

		// --- Project details: the frame scans down, the shot settles, the tag slides in.
		for (const detail of q('[data-reveal="detail"]')) {
			const fig = detail.querySelector('figure');
			const tl = gsap.timeline({
				scrollTrigger: onScroll(detail, 'top 84%'),
				defaults: { ease: 'expo.out' }
			});
			if (fig) {
				tl.from(fig, {
					clipPath: 'inset(0 0 100% 0)',
					duration: 1.3,
					ease: 'power3.inOut',
					...clear
				})
					.from(fig.querySelector('img'), { scale: 1.12, duration: 1.6, ...clear }, 0.2)
					.from(
						fig.querySelector('figcaption'),
						{ xPercent: 100, opacity: 0, duration: 0.8, ...clear },
						0.9
					);
			}
			tl.from(
				q(':scope > :not(figure)', detail),
				{ opacity: 0, y: 16, duration: 0.9, stagger: 0.06, ...clear },
				fig ? 0.5 : 0
			);
		}

		// --- Contact: actions step in, the form is ruled row by row.
		for (const group of q('[data-reveal="actions"]')) {
			gsap.from(q(':scope > *', group), {
				scrollTrigger: onScroll(group),
				opacity: 0,
				y: 18,
				duration: 0.9,
				stagger: 0.08,
				ease: 'expo.out',
				...clear
			});
		}
		for (const form of q('[data-reveal="form"]')) {
			gsap
				.timeline({ scrollTrigger: onScroll(form), defaults: { ease: 'expo.out' } })
				.from(form, { clipPath: 'inset(0 100% 0 0)', duration: 1, ...clear })
				.from(
					q(':scope > *', form),
					{ opacity: 0, x: -12, duration: 0.7, stagger: 0.07, ...clear },
					0.2
				);
		}
	});

	// Layout settles after fonts and lazy images; recompute trigger positions then.
	document.fonts?.ready.then(() => ScrollTrigger.refresh());
	return () => ctx.revert();
}
