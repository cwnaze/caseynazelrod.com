<script lang="ts">
	import './layout.css';
	import favicon from '$lib/assets/favicon.svg';
	import Nav from '$lib/components/Nav.svelte';
	import { injectAnalytics } from '@vercel/analytics/sveltekit';

	injectAnalytics();

	let { children } = $props();
</script>

<svelte:head><link rel="icon" href={favicon} /></svelte:head>
<a class="skip" href="#role">Skip to content</a>
<Nav />
{@render children()}

<style>
	.skip {
		position: fixed;
		top: -4rem;
		left: 1rem;
		z-index: 50;
		padding: 0.75rem 1rem;
		background: var(--color-ink);
		color: var(--color-paper);
		font-family: var(--font-display);
		font-weight: 600;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		font-size: 0.85rem;
	}
	.skip:focus {
		top: 0.75rem;
	}
</style>
