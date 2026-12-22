<script lang="ts">
	import Section from './Section.svelte';
	import { about } from '$lib/data/about';
	import { formatMonthYear } from '$lib/utils/date';

	// Current roles first, then most recent end date.
	const experience = $derived(
		[...about.experience].sort(
			(a, b) =>
				(b.endDate ?? '9999').localeCompare(a.endDate ?? '9999') ||
				b.startDate.localeCompare(a.startDate)
		)
	);
</script>

<Section id="role" title="Security engineering, then everything else">
	{#each about.narrative as paragraph, i (i)}
		<p class="prose" data-reveal="prose">{paragraph}</p>
	{/each}
	<p class="prose now" data-reveal="prose">
		Currently building <strong>{about.currentlyBuilding}</strong>.
	</p>

	<table data-reveal="rows">
		<caption>Experience</caption>
		<thead>
			<tr><th scope="col">Role</th><th scope="col">Where</th><th scope="col">When</th></tr>
		</thead>
		<tbody>
			{#each experience as e (e.org + e.startDate)}
				<tr class:current={!e.endDate}>
					<th scope="row">{e.role}</th>
					<td>{e.org}</td>
					<td class="tabular when"
						>{formatMonthYear(e.startDate)} – {e.endDate
							? formatMonthYear(e.endDate)
							: 'Present'}</td
					>
				</tr>
			{/each}
		</tbody>
	</table>
</Section>

<style>
	.prose {
		max-width: 62ch;
		margin: 0 0 1.25rem;
		color: var(--color-ink-2);
	}
	.now strong {
		color: var(--color-ink);
		font-weight: 600;
	}
	table {
		width: 100%;
		margin-top: 3rem;
		border-collapse: collapse;
		border: 1px solid var(--color-ink);
		background: var(--color-paper);
	}
	caption {
		text-align: left;
		padding: 0 0 0.6rem;
		font-family: var(--font-display);
		font-weight: 600;
		letter-spacing: 0.06em;
		font-size: 0.85rem;
		text-transform: uppercase;
		color: var(--color-ink-3);
	}
	thead th {
		font-family: var(--font-display);
		font-weight: 600;
		letter-spacing: 0.06em;
		font-size: 0.85rem;
		text-transform: uppercase;
		color: var(--color-ink-3);
		text-align: left;
		padding: 0.5rem 0.9rem;
		border-bottom: 1px solid var(--color-ink);
	}
	tbody th,
	td {
		padding: 0.8rem 0.9rem;
		text-align: left;
		vertical-align: top;
		border-bottom: 1px solid var(--color-grid);
	}
	/* The last row closes on the table's ink frame, not a light divider. */
	tbody tr:last-child > * {
		border-bottom: none;
	}
	tbody th {
		font-weight: 600;
	}
	td {
		color: var(--color-ink-2);
	}
	.when {
		font-family: var(--font-mono);
		font-size: 0.75rem;
		white-space: nowrap;
	}
	tr.current th,
	tr.current td {
		background: color-mix(in srgb, var(--color-signal) 9%, var(--color-paper));
	}
	tr.current .when {
		color: var(--color-signal-ink);
	}
	@media (max-width: 599px) {
		thead {
			display: none;
		}
		tbody tr {
			display: grid;
			grid-template-columns: 1fr;
			padding: 0.75rem 0.9rem;
			border-bottom: 1px solid var(--color-grid);
		}
		tbody tr:last-child {
			border-bottom: none;
		}
		/* Stacked rows tint as one block, not cell by cell. */
		tbody tr.current {
			background: color-mix(in srgb, var(--color-signal) 9%, var(--color-paper));
		}
		tr.current th,
		tr.current td {
			background: none;
		}
		tbody th,
		td {
			padding: 0;
			border: 0;
		}
		.when {
			margin-top: 0.25rem;
		}
	}
</style>
