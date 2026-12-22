<script lang="ts">
	import { hero } from '$lib/data/hero';
	const year = new Date().getFullYear();
</script>

<footer>
	<span>© {year} {hero.name}</span>
	<span>Assembled in SvelteKit and three.js</span>
</footer>

<style>
	footer {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0.5rem 1.5rem;
		padding: 1.25rem 0 2rem;
		border-top: 1px solid var(--color-ink);
		font-family: var(--font-display);
		font-weight: 600;
		letter-spacing: 0.06em;
		font-size: 0.85rem;
		text-transform: uppercase;
		color: var(--color-ink-3);
	}
</style>
