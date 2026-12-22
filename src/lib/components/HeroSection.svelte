<script lang="ts">
	import { hero } from '$lib/data/hero';
	import { stages } from '$lib/data/assembly';
	import { tour } from '$lib/assembly/scroll.svelte';

	const [first, last] = hero.name.split(' ');
</script>

<section id="top" class="hero" aria-labelledby="hero-name">
	<div class="block" data-hero="block">
		<h1 id="hero-name" data-hero="name">
			<span class="line"><span>{first}</span></span>
			<span class="line"><span>{last}</span></span>
		</h1>
		<p class="role" data-hero="role">
			{hero.title} <span class="at">at</span> <span class="org">{hero.org}</span>
		</p>
		<p class="lead" data-hero="lead">{hero.lead}</p>
		<div class="actions" data-hero="actions">
			<a class="primary" href="#projects">See what I build</a>
			<a class="secondary" href={hero.linkedinUrl} target="_blank" rel="noopener noreferrer"
				>Connect on LinkedIn</a
			>
		</div>
		<dl class="fields tabular" data-hero="fields">
			<div>
				<dt>Drawing</dt>
				<dd>Exploded view</dd>
			</div>
			<div>
				<dt>Sheet</dt>
				<dd class="num">1 of {stages.length + 1}</dd>
			</div>
			<div>
				<dt>Rev</dt>
				<dd class="num">D</dd>
			</div>
			<div>
				<dt>Elsewhere</dt>
				<dd>
					<a href={hero.githubUrl} target="_blank" rel="noopener noreferrer">GitHub</a>
					<span aria-hidden="true">/</span>
					<a href={hero.resumeUrl} target="_blank" rel="noopener">Resume</a>
				</dd>
			</div>
		</dl>
	</div>
	<button
		type="button"
		class="cue"
		data-hero="cue"
		onclick={(e) => {
			e.stopPropagation();
			tour.play();
		}}
	>
		Scroll to assemble <span class="arrow" aria-hidden="true">↓</span>
	</button>
</section>

<style>
	.hero {
		position: relative;
		min-height: 100svh;
		display: flex;
		flex-direction: column;
		justify-content: flex-end;
		padding: 6rem 0 4.5rem;
	}
	.block {
		border: 1px solid var(--color-ink);
		background: var(--color-paper);
	}
	h1 {
		margin: 0;
		padding: 1.25rem 1.5rem 1rem;
		font-family: var(--font-display);
		font-weight: 700;
		font-size: clamp(3.5rem, 6.4vw, 6rem);
		line-height: 0.88;
		letter-spacing: -0.02em;
		text-transform: uppercase;
		border-bottom: 1px solid var(--color-ink);
	}
	h1 .line {
		display: block;
		overflow: hidden;
		padding-bottom: 0.04em;
	}
	h1 .line > span {
		display: block;
	}
	.role {
		margin: 0;
		padding: 0.9rem 1.5rem;
		border-bottom: 1px solid var(--color-ink);
		font-family: var(--font-display);
		font-weight: 600;
		font-size: 1.5rem;
		line-height: 1.2;
		text-transform: uppercase;
		letter-spacing: 0.01em;
	}
	.at {
		color: var(--color-ink-3);
		font-weight: 500;
	}
	.org {
		color: var(--color-signal-ink);
	}
	.lead {
		margin: 0;
		padding: 1rem 1.5rem 1.25rem;
		max-width: 60ch;
		color: var(--color-ink-2);
	}
	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem;
		padding: 0 1.5rem 1.5rem;
	}
	.actions a {
		padding: 0.85rem 1.25rem;
		font-family: var(--font-display);
		font-weight: 600;
		letter-spacing: 0.06em;
		font-size: 0.95rem;
		text-transform: uppercase;
		text-decoration: none;
		border: 1px solid var(--color-ink);
		transition:
			background 200ms var(--ease-settle),
			color 200ms var(--ease-settle);
	}
	.primary {
		background: var(--color-signal);
		border-color: var(--color-signal) !important;
		color: var(--color-ink);
	}
	.primary:hover {
		background: var(--color-ink);
		border-color: var(--color-ink) !important;
		color: var(--color-paper);
	}
	.secondary {
		color: var(--color-ink);
	}
	.secondary:hover {
		background: var(--color-ink);
		color: var(--color-paper);
	}
	.fields {
		display: grid;
		grid-template-columns: auto auto auto 1fr;
		margin: 0;
		border-top: 1px solid var(--color-ink);
		font-family: var(--font-display);
		font-weight: 500;
		letter-spacing: 0.06em;
		font-size: 0.85rem;
		text-transform: uppercase;
	}
	.fields div {
		padding: 0.6rem 1.5rem 0.7rem;
	}
	.fields div + div {
		border-left: 1px solid var(--color-ink);
	}
	dt {
		font-family: var(--font-display);
		font-weight: 600;
		letter-spacing: 0.06em;
		font-size: 0.75rem;
		color: var(--color-ink-3);
	}
	dd {
		margin: 0.15rem 0 0;
		white-space: nowrap;
		color: var(--color-ink);
	}
	dd.num {
		font-family: var(--font-mono);
		font-size: 0.78rem;
		letter-spacing: 0.02em;
	}
	dd a {
		color: inherit;
	}
	dd a:hover {
		color: var(--color-signal-ink);
	}
	.cue {
		position: absolute;
		bottom: 1.25rem;
		left: 0;
		margin: 0;
		font-family: var(--font-display);
		font-weight: 600;
		letter-spacing: 0.06em;
		font-size: 0.85rem;
		text-transform: uppercase;
		color: var(--color-ink-3);
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.35rem 0;
		border: 0;
		background: none;
		cursor: pointer;
		transition: color 200ms var(--ease-settle);
	}
	.cue:hover,
	.cue:focus-visible {
		color: var(--color-ink);
	}
	.arrow {
		display: inline-block;
		transition: transform 300ms var(--ease-settle);
	}
	.cue:hover .arrow {
		transform: translateY(3px);
	}

	@media (max-width: 899px) {
		.hero {
			min-height: auto;
			padding: 2rem 0 4rem;
		}
		.fields {
			grid-template-columns: 1fr 1fr;
		}
		.fields div:nth-child(odd) {
			border-left: 0;
		}
		.fields div:nth-child(-n + 2) {
			border-bottom: 1px solid var(--color-ink);
		}
		.cue {
			display: none;
		}
	}
</style>
