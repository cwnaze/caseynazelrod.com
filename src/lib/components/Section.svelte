<script lang="ts">
	import type { Snippet } from 'svelte';
	import { stages } from '$lib/data/assembly';
	import { assembly } from '$lib/assembly/scroll.svelte';

	let { id, title, children }: { id: string; title: string; children: Snippet } = $props();

	const index = $derived(stages.findIndex((s) => s.sectionId === id));
	const part = $derived(stages[index]);
</script>

<section {id} class="section" aria-labelledby="{id}-title">
	<div data-reveal="head">
		<h2 id="{id}-title">
			<span class="balloon" class:live={assembly.active === index} aria-hidden="true"
				>{index + 1}</span
			>
			<span class="title">{title}</span>
		</h2>
		<p class="part">Part {index + 1}: {part.part}</p>
	</div>
	{@render children()}
</section>

<style>
	.section {
		min-height: 92svh;
		padding: 9rem 0 4rem;
	}
	h2 {
		display: flex;
		align-items: center;
		gap: 1rem;
		margin: 0;
		font-family: var(--font-display);
		font-weight: 700;
		font-size: clamp(2.25rem, 3.6vw, 3.5rem);
		line-height: 1;
		letter-spacing: -0.01em;
		text-transform: uppercase;
		text-wrap: balance;
	}
	.balloon {
		flex: none;
		display: grid;
		place-items: center;
		width: 2.75rem;
		height: 2.75rem;
		border: 1px solid var(--color-ink);
		border-radius: 50%;
		font-family: var(--font-mono);
		font-size: 0.95rem;
		font-weight: 500;
		transition:
			background 300ms var(--ease-settle),
			color 300ms var(--ease-settle),
			border-color 300ms var(--ease-settle);
	}
	.balloon.live {
		background: var(--color-signal);
		border-color: var(--color-signal);
		color: var(--color-ink);
	}
	.part {
		margin: 0.75rem 0 2.5rem calc(2.75rem + 1rem);
		font-family: var(--font-display);
		font-weight: 500;
		letter-spacing: 0.06em;
		font-size: 0.85rem;
		text-transform: uppercase;
		color: var(--color-ink-3);
	}
</style>
