<script lang="ts">
	import Section from './Section.svelte';
	import { projects } from '$lib/data/projects';
	import { resolveImage } from '$lib/images';
</script>

<Section id="projects" title="What I build">
	<p class="intro" data-reveal="prose">
		Software I designed, wrote, and shipped. The source is public.
	</p>
	{#each projects as p, i (p.slug)}
		<article class="detail" data-reveal="detail">
			{#if p.images[0]}
				<figure>
					<enhanced:img
						src={resolveImage(p.images[0].src)}
						alt={p.images[0].alt}
						loading={i === 0 ? 'eager' : 'lazy'}
						sizes="(max-width: 899px) 92vw, 40vw"
					/>
					<figcaption>Detail {String.fromCharCode(65 + i)}</figcaption>
				</figure>
			{/if}
			<div class="head">
				<h3>{p.title}</h3>
				<span class="year tabular">{p.year}</span>
			</div>
			<p class="summary">{p.summary}</p>
			{#if p.description}<p class="desc">{p.description}</p>{/if}
			<p class="stack">{p.techStack.join(' / ')}</p>
			{#if p.links}
				<ul class="links">
					{#if p.links.repo}<li>
							<a href={p.links.repo} target="_blank" rel="noopener noreferrer">Source</a>
						</li>{/if}
					{#if p.links.site}<li>
							<a href={p.links.site} target="_blank" rel="noopener noreferrer">Visit site</a>
						</li>{/if}
					{#if p.links.demo}<li>
							<a href={p.links.demo} target="_blank" rel="noopener noreferrer">Live demo</a>
						</li>{/if}
					{#if p.links.writeup}<li>
							<a href={p.links.writeup} target="_blank" rel="noopener noreferrer">Write-up</a>
						</li>{/if}
				</ul>
			{/if}
		</article>
	{/each}
</Section>

<style>
	.intro {
		margin: 0 0 2.5rem;
		color: var(--color-ink-2);
	}
	.detail {
		padding: 0 0 3.5rem;
	}
	.detail + .detail {
		padding-top: 3.5rem;
		border-top: 1px solid var(--color-ink);
	}
	figure {
		position: relative;
		/* The Detail tag slides in from beyond the frame; keep it from widening the page. */
		overflow: clip;
		margin: 0 0 1.25rem;
		border: 1px solid var(--color-ink);
		background: var(--color-paper);
		padding: 0.5rem;
	}
	figure :global(img) {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 16 / 10;
		object-fit: cover;
		object-position: top;
	}
	figcaption {
		position: absolute;
		right: -1px;
		bottom: -1px;
		padding: 0.3rem 0.6rem;
		background: var(--color-ink);
		color: var(--color-paper);
		font-family: var(--font-display);
		font-weight: 500;
		letter-spacing: 0.06em;
		font-size: 0.85rem;
		text-transform: uppercase;
	}
	.head {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 1rem;
	}
	h3 {
		margin: 0;
		font-family: var(--font-display);
		font-weight: 700;
		font-size: 2rem;
		line-height: 1;
		text-transform: uppercase;
	}
	.year {
		font-family: var(--font-mono);
		font-size: 0.75rem;
		color: var(--color-ink-3);
		white-space: nowrap;
	}
	.summary {
		margin: 0.75rem 0 0;
		font-size: 1.15rem;
		font-weight: 500;
		max-width: 52ch;
	}
	.desc {
		margin: 0.6rem 0 0;
		max-width: 62ch;
		color: var(--color-ink-2);
	}
	.stack {
		margin: 1rem 0 0;
		font-family: var(--font-display);
		font-weight: 500;
		letter-spacing: 0.06em;
		font-size: 0.85rem;
		text-transform: uppercase;
		color: var(--color-ink-3);
	}
	.links {
		display: flex;
		gap: 1.25rem;
		margin: 1.25rem 0 0;
		padding: 0;
		list-style: none;
	}
	.links a {
		font-family: var(--font-display);
		font-weight: 600;
		letter-spacing: 0.06em;
		font-size: 0.95rem;
		text-transform: uppercase;
		color: var(--color-ink);
		text-decoration: underline;
		text-decoration-color: var(--color-signal);
		text-decoration-thickness: 2px;
	}
	.links a:hover {
		color: var(--color-signal-ink);
	}
</style>
