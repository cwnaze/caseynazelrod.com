<script lang="ts">
	import Section from './Section.svelte';
	import { accomplishments } from '$lib/data/certs';
</script>

<Section id="record" title="Tested under attack">
	<p class="intro" data-reveal="prose">
		International and national competition in offensive and defensive security, from Bangkok to
		Tartu.
	</p>
	<ol class="log" data-reveal="log">
		{#each accomplishments as a (a.id)}
			<li>
				<span class="year tabular" data-year={a.date?.slice(0, 4)}>{a.date?.slice(0, 4)}</span>
				<div>
					<h3>{a.title}</h3>
					{#if a.description}<p>{a.description}</p>{/if}
				</div>
			</li>
		{/each}
	</ol>
</Section>

<style>
	.intro {
		max-width: 56ch;
		margin: 0 0 2rem;
		color: var(--color-ink-2);
	}
	.log {
		margin: 0;
		padding: 0;
		list-style: none;
		border-top: 1px solid var(--color-ink);
	}
	li {
		display: grid;
		grid-template-columns: 4.5rem 1fr;
		gap: 1rem;
		padding: 1.1rem 0;
		border-bottom: 1px solid var(--color-ink);
	}
	.year {
		font-family: var(--font-mono);
		font-size: 0.85rem;
		color: var(--color-ink-3);
		padding-top: 0.2rem;
	}
	h3 {
		margin: 0;
		font-family: var(--font-display);
		font-weight: 600;
		font-size: 1.45rem;
		line-height: 1.15;
		text-transform: uppercase;
		text-wrap: balance;
	}
	li p {
		margin: 0.35rem 0 0;
		max-width: 58ch;
		color: var(--color-ink-2);
	}
</style>
