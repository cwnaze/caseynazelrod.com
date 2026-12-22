<script lang="ts">
	import { hero } from '$lib/data/hero';
	import { stages } from '$lib/data/assembly';
	import { assembly } from '$lib/assembly/scroll.svelte';

	let open = $state(false);
	const sheet = $derived(assembly.active + 2); // the hero is sheet 1
	const sheetLabel = $derived(
		assembly.active < 0 ? 'Exploded view' : stages[assembly.active].label
	);
</script>

<header class="nav">
	<a class="mark" href="#top" aria-label="{hero.name}, back to top">
		<span class="initials">CN</span>
		<span class="who">{hero.name}</span>
	</a>

	<p class="sheet tabular">
		Sheet {sheet} of {stages.length + 1}
		<span class="sheet-label"><span aria-hidden="true">·</span> {sheetLabel}</span>
	</p>

	<nav id="nav-sections" aria-label="Sections" class:open>
		<ul>
			{#each stages as s, i (s.sectionId)}
				<li>
					<a
						href="#{s.sectionId}"
						aria-current={assembly.active === i ? 'location' : undefined}
						onclick={() => (open = false)}>{s.label}</a
					>
				</li>
			{/each}
		</ul>
	</nav>

	<a class="linkedin" href={hero.linkedinUrl} target="_blank" rel="noopener noreferrer">LinkedIn</a>

	<button
		class="menu"
		type="button"
		aria-expanded={open}
		aria-controls="nav-sections"
		onclick={() => (open = !open)}
	>
		{open ? 'Close' : 'Menu'}
	</button>
</header>

<style>
	.nav {
		position: fixed;
		inset: 0 0 auto 0;
		z-index: 20;
		display: flex;
		align-items: center;
		gap: 1.5rem;
		height: 3.5rem;
		padding: 0 1.5rem;
		background: var(--color-paper);
		border-bottom: 1px solid var(--color-ink);
		font-family: var(--font-display);
		font-weight: 500;
		letter-spacing: 0.06em;
		font-size: 0.85rem;
		text-transform: uppercase;
	}
	a {
		color: var(--color-ink);
		text-decoration: none;
	}
	.mark {
		display: flex;
		align-items: center;
		gap: 0.75rem;
	}
	.initials {
		display: grid;
		place-items: center;
		width: 2rem;
		height: 2rem;
		border: 1px solid var(--color-ink);
		font-family: var(--font-display);
		font-size: 0.95rem;
		font-weight: 700;
		letter-spacing: 0;
	}
	.sheet {
		margin: 0 auto 0 0;
		padding-left: 1.5rem;
		border-left: 1px solid var(--color-ink);
		color: var(--color-ink-3);
	}
	.sheet {
		font-family: var(--font-mono);
		font-size: 0.75rem;
		letter-spacing: 0.04em;
	}
	.sheet-label {
		font-family: var(--font-display);
		font-weight: 500;
		letter-spacing: 0.06em;
		font-size: 0.85rem;
		color: var(--color-ink);
	}
	ul {
		display: flex;
		gap: 1.25rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	nav a {
		font-family: var(--font-display);
		font-weight: 600;
		letter-spacing: 0.06em;
		font-size: 0.85rem;
		color: var(--color-ink-2);
		padding: 0.25rem 0;
		border-bottom: 1px solid transparent;
		transition:
			color 200ms var(--ease-settle),
			border-color 200ms var(--ease-settle);
	}
	nav a:hover {
		color: var(--color-ink);
		border-bottom-color: var(--color-ink);
	}
	nav a[aria-current] {
		color: var(--color-signal-ink);
		border-bottom-color: var(--color-signal);
	}
	.linkedin {
		font-family: var(--font-display);
		font-weight: 600;
		letter-spacing: 0.06em;
		font-size: 0.85rem;
		padding: 0.55rem 0.9rem;
		background: var(--color-ink);
		color: var(--color-paper);
		transition: background 200ms var(--ease-settle);
	}
	.linkedin:hover {
		background: var(--color-signal-ink);
	}
	.menu {
		display: none;
		font: inherit;
		font-family: var(--font-display);
		font-weight: 600;
		letter-spacing: 0.06em;
		font-size: 0.85rem;
		text-transform: inherit;
		letter-spacing: inherit;
		background: none;
		border: 1px solid var(--color-ink);
		color: var(--color-ink);
		padding: 0.5rem 0.75rem;
		cursor: pointer;
	}

	@media (max-width: 1099px) {
		.who {
			display: none;
		}
	}
	@media (max-width: 899px) {
		.nav {
			gap: 0.75rem;
			padding: 0 1rem;
		}
		.sheet {
			padding-left: 0.75rem;
		}
		.menu {
			display: block;
		}
		nav {
			display: none;
			position: absolute;
			top: 100%;
			left: 0;
			right: 0;
			background: var(--color-paper);
			border-bottom: 1px solid var(--color-ink);
		}
		nav.open {
			display: block;
		}
		ul {
			flex-direction: column;
			gap: 0;
		}
		nav a {
			display: block;
			padding: 1rem;
			border-bottom: 1px solid var(--color-grid);
		}
	}
	@media (max-width: 479px) {
		.sheet-label {
			display: none;
		}
	}
</style>
