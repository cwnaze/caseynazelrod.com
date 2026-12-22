<script lang="ts">
	import Section from './Section.svelte';
	import { certifications } from '$lib/data/certs';
	import { about } from '$lib/data/about';
	import { formatMonthYear, daysUntil } from '$lib/utils/date';
	import type { Certification } from '$lib/data/certs';

	// Status comes from the dates as well as the data, so a cert that quietly
	// passes its expiry never keeps reading as active.
	function status(c: Certification) {
		if (c.status === 'in-progress') return { label: 'In progress', tone: 'live' };
		if (c.status === 'expired' || (c.expiryDate && daysUntil(c.expiryDate) < 0))
			return { label: 'Expired', tone: 'spent' };
		return { label: 'Active', tone: 'ok' };
	}
	function dates(c: Certification) {
		if (!c.issueDate) return '—';
		const issued = formatMonthYear(c.issueDate);
		return c.expiryDate ? `${issued} – ${formatMonthYear(c.expiryDate)}` : issued;
	}
</script>

<Section id="credentials" title="Credentials">
	<p class="edu" data-reveal="prose">{about.education}</p>
	<table data-reveal="rows">
		<thead>
			<tr>
				<th scope="col">Certification</th>
				<th scope="col">Dates</th>
				<th scope="col">Status</th>
			</tr>
		</thead>
		<tbody>
			{#each certifications as c (c.id)}
				{@const s = status(c)}
				<tr>
					<th scope="row">
						<span class="name">{c.name}</span>
						<span class="issuer">{c.issuer}</span>
						{#if c.verifyUrl}
							<a href={c.verifyUrl} target="_blank" rel="noopener noreferrer"
								>Verify<span class="sr-only"> {c.name}</span></a
							>
						{/if}
					</th>
					<td class="tabular dates">{dates(c)}</td>
					<td><span class="status {s.tone}">{s.label}</span></td>
				</tr>
			{/each}
		</tbody>
	</table>
</Section>

<style>
	.edu {
		margin: 0 0 2rem;
		font-family: var(--font-display);
		font-weight: 600;
		font-size: 1.5rem;
		line-height: 1.2;
		text-transform: uppercase;
		max-width: 30ch;
	}
	table {
		width: 100%;
		border-collapse: collapse;
		border: 1px solid var(--color-ink);
		background: var(--color-paper);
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
		padding: 0.9rem;
		text-align: left;
		vertical-align: top;
		border-bottom: 1px solid var(--color-grid);
	}
	/* The last row closes on the table's ink frame, not a light divider. */
	tbody tr:last-child > * {
		border-bottom: none;
	}
	.name {
		display: block;
		font-weight: 600;
	}
	.issuer {
		display: block;
		font-weight: 400;
		color: var(--color-ink-3);
		font-size: 0.95rem;
	}
	tbody th a {
		display: inline-block;
		margin-top: 0.35rem;
		font-family: var(--font-display);
		font-weight: 500;
		letter-spacing: 0.06em;
		font-size: 0.85rem;
		text-transform: uppercase;
		color: var(--color-ink);
		text-decoration-color: var(--color-signal);
	}
	.dates {
		font-family: var(--font-mono);
		font-size: 0.75rem;
		color: var(--color-ink-2);
		white-space: nowrap;
	}
	.status {
		font-family: var(--font-mono);
		font-size: 0.72rem;
		letter-spacing: 0.04em;
		text-transform: uppercase;
		padding: 0.2rem 0.45rem;
		border: 1px solid currentColor;
		white-space: nowrap;
	}
	.status.live {
		color: var(--color-signal-ink);
	}
	.status.spent {
		color: var(--color-ink-3);
		border-style: dashed;
	}
	.status.ok {
		color: var(--color-ink);
	}
	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip: rect(0 0 0 0);
		white-space: nowrap;
	}
	@media (max-width: 599px) {
		thead {
			display: none;
		}
		tbody tr {
			display: grid;
			grid-template-columns: 1fr auto;
			gap: 0.35rem 1rem;
			padding: 0.85rem 0.9rem;
			border-bottom: 1px solid var(--color-grid);
		}
		tbody tr:last-child {
			border-bottom: none;
		}
		tbody th,
		td {
			padding: 0;
			border: 0;
		}
		tbody th {
			grid-column: 1 / -1;
		}
	}
</style>
