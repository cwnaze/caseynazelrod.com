<script lang="ts">
	import { onMount } from 'svelte';
	import Assembly from '$lib/components/Assembly.svelte';
	import HeroSection from '$lib/components/HeroSection.svelte';
	import RoleSection from '$lib/components/RoleSection.svelte';
	import RecordSection from '$lib/components/RecordSection.svelte';
	import ProjectsSection from '$lib/components/ProjectsSection.svelte';
	import CredentialsSection from '$lib/components/CredentialsSection.svelte';
	import ContactSection from '$lib/components/ContactSection.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import { hero } from '$lib/data/hero';
	import { startScrollAssembly } from '$lib/assembly/scroll.svelte';

	onMount(() => {
		let stop = () => {};
		let cancelled = false;
		startScrollAssembly().then((fn) => (cancelled ? fn() : (stop = fn)));
		return () => {
			cancelled = true;
			stop();
		};
	});
</script>

<svelte:head>
	<title>{hero.name}, {hero.title} at {hero.org}</title>
	<meta name="description" content={hero.lead} />
</svelte:head>

<Assembly />

<main class="column">
	<HeroSection />
	<RoleSection />
	<RecordSection />
	<ProjectsSection />
	<CredentialsSection />
	<ContactSection />
	<Footer />
</main>

<style>
	.column {
		position: relative;
		z-index: 1;
		width: 42vw;
		min-width: 0;
		padding: 0 2.5rem 0 clamp(1.5rem, 4vw, 4.5rem);
	}
	@media (max-width: 899px) {
		.column {
			width: auto;
			padding: 3.5rem 1.25rem 0; /* clear the fixed nav */
		}
	}
</style>
