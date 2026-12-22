<script lang="ts">
	import Section from './Section.svelte';
	import ContactForm from './ContactForm.svelte';
	import { hero } from '$lib/data/hero';
</script>

<Section id="contact" title="Sealed. Let's talk.">
	<p class="lead" data-reveal="prose">
		If you're hiring for security, LinkedIn is the fastest way to reach me. Or send a note here; it
		lands straight in my inbox.
	</p>
	<div class="actions" data-reveal="actions">
		<a class="primary" href={hero.linkedinUrl} target="_blank" rel="noopener noreferrer"
			>Connect on LinkedIn</a
		>
		<a href={hero.githubUrl} target="_blank" rel="noopener noreferrer">GitHub</a>
		<a href={hero.resumeUrl} target="_blank" rel="noopener">Resume (PDF)</a>
	</div>
	<ContactForm />
</Section>

<style>
	.lead {
		max-width: 52ch;
		margin: 0 0 1.75rem;
		font-size: 1.15rem;
		color: var(--color-ink-2);
	}
	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem;
		margin-bottom: 2.5rem;
	}
	.actions a {
		padding: 0.85rem 1.25rem;
		border: 1px solid var(--color-ink);
		font-family: var(--font-display);
		font-weight: 600;
		letter-spacing: 0.06em;
		font-size: 0.95rem;
		text-transform: uppercase;
		text-decoration: none;
		color: var(--color-ink);
		transition:
			background 200ms var(--ease-settle),
			color 200ms var(--ease-settle);
	}
	.actions a:hover {
		background: var(--color-ink);
		color: var(--color-paper);
	}
	.actions .primary {
		background: var(--color-signal);
		border-color: var(--color-signal);
	}
	.actions .primary:hover {
		border-color: var(--color-ink);
	}
</style>
