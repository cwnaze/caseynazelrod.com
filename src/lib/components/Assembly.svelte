<script lang="ts">
	import { onMount } from 'svelte';
	import { stages } from '$lib/data/assembly';
	import { assembly } from '$lib/assembly/scroll.svelte';
	import type { AnchorReading } from '$lib/assembly/scene';

	let host = $state<HTMLDivElement>()!;
	let canvas = $state<HTMLCanvasElement>()!;
	let webgl = $state(true);
	let size = $state({ w: 0, h: 0 });
	let anchors = $state<AnchorReading[]>([]);
	let axis = $state<[number, number, number, number]>([0, 0, 0, 0]);

	// Labels sit in a column at the stage's right edge, each at its anchor's height,
	// pushed apart so two callouts never overlap.
	const labels = $derived.by(() => {
		const gap = 46;
		// Only parts still waiting to be fitted (and the one seating now) carry callouts.
		const shown = anchors.filter(
			(a) => a.visible && (assembly.stage[a.stage] < 0.98 || assembly.active === a.stage)
		);
		const sorted = shown.sort((a, b) => a.y - b.y);
		let last = -Infinity;
		const placed = sorted.map((a) => {
			const y = Math.max(a.y, last + gap, 80);
			last = y;
			return { ...a, ly: Math.min(y, size.h - 40) };
		});
		return placed.sort((a, b) => a.stage - b.stage);
	});
	const labelX = $derived(size.w - 236);

	onMount(() => {
		// Phones get no model: there isn't the room beside the copy for it. The scene
		// is only built at desktop widths (and torn down if the window narrows), so a
		// phone never downloads or runs three.js.
		const desktop = window.matchMedia('(min-width: 900px)');
		let stop = () => {};
		const sync = () => {
			stop();
			stop = desktop.matches ? build() : () => {};
		};
		sync();
		desktop.addEventListener('change', sync);
		return () => {
			desktop.removeEventListener('change', sync);
			stop();
		};
	});

	function build(): () => void {
		let disposed = false;
		let frame = 0;
		let cleanup = () => {};

		const probe = document.createElement('canvas');
		if (!probe.getContext('webgl2') && !probe.getContext('webgl')) {
			webgl = false;
			return () => {};
		}

		// The part markings are painted with the page's own drafting faces, so load
		// them before the textures are drawn.
		const fonts = Promise.all([
			document.fonts.load('700 110px "Barlow Condensed"'),
			document.fonts.load('600 40px "JetBrains Mono Variable"')
		]).catch(() => {});
		Promise.all([import('$lib/assembly/scene'), fonts]).then(([{ createAssemblyScene }]) => {
			if (disposed) return;
			const scene = createAssemblyScene(canvas);
			const fit = () => {
				const r = host.getBoundingClientRect();
				size = { w: r.width, h: r.height };
				scene.resize(r.width, r.height);
			};
			fit();
			const ro = new ResizeObserver(fit);
			ro.observe(host);

			// The hero's one authored entrance: the parts drift apart into their exploded
			// stations over the first second and a half.
			const start = performance.now();
			let last = start;
			// What the scene shows: each stage chases its scroll target with a critically
			// damped follow, so a jumpy wheel or trackpad still produces one smooth glide.
			const shown = assembly.stage.map((v) => v);
			let page = assembly.page;
			const loop = (now: number) => {
				const motion = !assembly.reducedMotion;
				const dt = Math.min(0.1, (now - last) / 1000);
				last = now;
				const k = motion ? 1 - Math.exp(-dt * 5.5) : 1;
				assembly.stage.forEach((v, i) => (shown[i] += (v - shown[i]) * k));
				page += (assembly.page - page) * k;
				const intro = motion ? Math.min(1, (now - start) / 1600) : 1;
				const spread = 1 - Math.pow(1 - intro, 3);
				const stageValues = shown.map((v) => 1 - (1 - v) * (0.55 + 0.45 * spread));
				scene.render(stageValues, now, motion, page);
				anchors = scene.anchors();
				axis = scene.axis();
				frame = requestAnimationFrame(loop);
			};
			frame = requestAnimationFrame(loop);

			cleanup = () => {
				cancelAnimationFrame(frame);
				ro.disconnect();
				scene.dispose();
			};
		});

		return () => {
			disposed = true;
			cleanup();
		};
	}
</script>

<div class="stage" bind:this={host} aria-hidden="true">
	{#if webgl}
		<svg class="axis" width={size.w} height={size.h} style="opacity: {1 - assembly.stage[4]}">
			<line x1={axis[0]} y1={axis[1]} x2={axis[2]} y2={axis[3]} />
		</svg>
		<canvas bind:this={canvas}></canvas>
		<svg class="leaders" width={size.w} height={size.h}>
			{#each labels as a (a.stage)}
				<polyline
					points="{a.x},{a.y} {labelX - 36},{a.ly} {labelX - 8},{a.ly}"
					class:live={assembly.active === a.stage}
					class:seated={assembly.stage[a.stage] >= 0.98}
				/>
				<circle cx={a.x} cy={a.y} r="2.5" class:live={assembly.active === a.stage} />
			{/each}
		</svg>
		{#each labels as a (a.stage)}
			<!-- Each label jumps to the section that seats its part. The stage is hidden
			     from assistive tech and out of the tab order; the nav carries the same
			     links for keyboard and screen-reader users. -->
			<a
				class="callout"
				href="#{stages[a.stage].sectionId}"
				tabindex="-1"
				class:live={assembly.active === a.stage}
				class:seated={assembly.stage[a.stage] >= 0.98}
				style="transform: translate({labelX}px, {a.ly - 15}px)"
			>
				<span class="balloon">{a.stage + 1}</span>
				<span class="name">{stages[a.stage].part}</span>
			</a>
		{/each}
	{:else}
		<!-- No WebGL: the same module as a static exploded line drawing. -->
		<svg class="fallback" viewBox="0 0 400 520" role="presentation">
			<g fill="none" stroke="currentColor" stroke-width="1.5">
				<path d="M60 70 L200 30 L340 70 L200 110 Z" />
				<path d="M150 170 L200 156 L250 170 L200 184 Z" fill="var(--color-signal)" />
				<path d="M140 220 L200 202 L260 220 L200 238 Z M140 220 v14 M260 220 v14" />
				<path d="M70 300 L200 262 L330 300 L200 338 Z" />
				<path d="M60 420 L200 380 L340 420 L200 460 Z M60 420 v24 L200 484 L340 444 V420" />
			</g>
			<g stroke="currentColor" stroke-dasharray="4 5" opacity="0.5">
				<line x1="200" y1="20" x2="200" y2="500" />
			</g>
		</svg>
	{/if}
</div>

<style>
	.stage {
		position: fixed;
		inset: 0 0 0 auto;
		width: 58vw;
		height: 100svh;
		pointer-events: none;
		z-index: 0;
	}
	canvas,
	.axis,
	.leaders {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	.axis line {
		stroke: var(--color-ink-3);
		stroke-width: 1;
		stroke-dasharray: 10 4 2 4;
		vector-effect: non-scaling-stroke;
	}
	polyline {
		fill: none;
		stroke: var(--color-ink-3);
		stroke-width: 1;
		vector-effect: non-scaling-stroke;
		transition: stroke 300ms var(--ease-settle);
	}
	polyline.live {
		stroke: var(--color-signal-ink);
	}
	circle {
		fill: var(--color-ink);
	}
	circle.live {
		fill: var(--color-signal);
	}
	.callout {
		position: absolute;
		top: 0;
		left: 0;
		display: flex;
		align-items: center;
		gap: 0.6rem;
		font-family: var(--font-display);
		font-weight: 500;
		letter-spacing: 0.06em;
		font-size: 0.85rem;
		text-transform: uppercase;
		color: var(--color-ink-2);
		white-space: nowrap;
		text-decoration: none;
		will-change: transform;
		pointer-events: auto;
		cursor: pointer;
	}
	.callout .name {
		text-decoration: underline 1px transparent;
		text-underline-offset: 0.3em;
		transition:
			color 200ms var(--ease-settle),
			text-decoration-color 200ms var(--ease-settle);
	}
	.callout:hover .name {
		color: var(--color-ink);
		text-decoration-color: currentColor;
	}
	.callout:hover .balloon {
		border-color: var(--color-ink);
		background: var(--color-ink);
		color: var(--color-paper);
	}
	.callout.live:hover .name {
		color: var(--color-signal-ink);
	}
	.callout.live:hover .balloon {
		background: var(--color-signal);
		border-color: var(--color-signal);
		color: var(--color-ink);
	}
	.balloon {
		font-family: var(--font-mono);
		letter-spacing: 0;
		display: grid;
		place-items: center;
		width: 30px;
		height: 30px;
		border: 1px solid var(--color-ink);
		border-radius: 50%;
		background: var(--color-paper);
		font-size: 0.75rem;
		color: var(--color-ink);
		transition:
			background 300ms var(--ease-settle),
			color 300ms var(--ease-settle);
	}
	.callout.live .balloon {
		background: var(--color-signal);
		border-color: var(--color-signal);
		color: var(--color-ink);
	}
	.callout.live .name {
		color: var(--color-signal-ink);
	}
	.name {
		padding: 0.2rem 0.4rem;
		background: color-mix(in srgb, var(--color-paper) 88%, transparent);
	}
	.fallback {
		position: absolute;
		inset: 10% 15%;
		width: 70%;
		height: 80%;
		color: var(--color-ink);
	}

	@media (max-width: 899px) {
		.stage {
			display: none;
		}
	}
</style>
