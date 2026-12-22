<script lang="ts">
	import { contact } from '$lib/data/contact';

	type SubmitStatus = 'idle' | 'submitting' | 'success' | 'error';

	let name = $state('');
	let email = $state('');
	let message = $state('');
	let status = $state<SubmitStatus>('idle');
	let errorMessage = $state('');
	// Honeypot: hidden from people, filled in by bots. Submitted as-is; the
	// endpoint silently drops any submission that has it set.
	let website = $state('');

	const DEFAULT_ERROR = 'Something went wrong sending that — please try again in a moment.';

	async function handleSubmit(e: SubmitEvent) {
		e.preventDefault();
		status = 'submitting';
		errorMessage = '';
		try {
			const response = await fetch(contact.submitUrl, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ name, email, message, website })
			});

			if (!response.ok) {
				// The endpoint returns a JSON `error` for the cases a visitor can act
				// on (a malformed address, too many messages sent). Surface it when
				// present; anything else is ours to fix, not theirs to read about.
				const body = await response.json().catch(() => null);
				errorMessage =
					response.status === 429 || response.status === 400
						? (body?.error ?? DEFAULT_ERROR)
						: DEFAULT_ERROR;
				status = 'error';
				return;
			}

			status = 'success';
		} catch {
			errorMessage = DEFAULT_ERROR;
			status = 'error';
		}
	}
</script>

{#if status === 'success'}
	<p class="done" role="status">Message sent. Thanks, {name || 'friend'}; I'll reply soon.</p>
{:else}
	<form data-reveal="form" onsubmit={handleSubmit} aria-busy={status === 'submitting'}>
		<div class="row">
			<label for="contact-name">Name</label>
			<input
				id="contact-name"
				type="text"
				required
				autocomplete="name"
				bind:value={name}
				disabled={status === 'submitting'}
			/>
		</div>
		<div class="row">
			<label for="contact-email">Email</label>
			<input
				id="contact-email"
				type="email"
				required
				autocomplete="email"
				bind:value={email}
				disabled={status === 'submitting'}
			/>
		</div>
		<div class="row">
			<label for="contact-message">Message</label>
			<textarea
				id="contact-message"
				required
				rows="4"
				bind:value={message}
				disabled={status === 'submitting'}></textarea>
		</div>

		<div class="trap" aria-hidden="true">
			<label for="contact-website">Website</label>
			<input
				id="contact-website"
				type="text"
				tabindex="-1"
				autocomplete="off"
				bind:value={website}
			/>
		</div>

		<div class="foot">
			<button type="submit" disabled={status === 'submitting'}>
				{status === 'submitting' ? 'Sending…' : 'Send message'}
			</button>
			{#if status === 'error'}
				<p class="error" role="alert">{errorMessage}</p>
			{/if}
		</div>
	</form>
{/if}

<style>
	form {
		border: 1px solid var(--color-ink);
		background: var(--color-paper);
	}
	.row {
		display: grid;
		grid-template-columns: 7rem 1fr;
		border-bottom: 1px solid var(--color-ink);
	}
	label {
		padding: 0.85rem 0.9rem;
		border-right: 1px solid var(--color-ink);
		font-family: var(--font-display);
		font-weight: 600;
		letter-spacing: 0.06em;
		font-size: 0.85rem;
		text-transform: uppercase;
		color: var(--color-ink-3);
	}
	input,
	textarea {
		font: inherit;
		color: var(--color-ink);
		caret-color: var(--color-signal);
		background: transparent;
		border: 0;
		padding: 0.75rem 0.9rem;
		resize: vertical;
	}
	input:focus-visible,
	textarea:focus-visible {
		outline: none;
		background: color-mix(in srgb, var(--color-signal) 8%, var(--color-paper));
	}
	input:disabled,
	textarea:disabled {
		color: var(--color-ink-3);
	}
	.trap {
		display: none;
	}
	.foot {
		display: flex;
		align-items: center;
		gap: 1rem;
		padding: 0.9rem;
	}
	button {
		font-family: var(--font-display);
		font-weight: 600;
		letter-spacing: 0.06em;
		font-size: 0.95rem;
		text-transform: uppercase;
		padding: 0.8rem 1.2rem;
		background: var(--color-ink);
		color: var(--color-paper);
		border: 1px solid var(--color-ink);
		cursor: pointer;
		transition: background 200ms var(--ease-settle);
	}
	button:hover:not(:disabled) {
		background: var(--color-signal-ink);
		border-color: var(--color-signal-ink);
	}
	button:disabled {
		cursor: progress;
		opacity: 0.7;
	}
	.error {
		margin: 0;
		color: var(--color-signal-ink);
		font-size: 0.95rem;
	}
	.done {
		margin: 0;
		padding: 1rem 0.9rem;
		border: 1px solid var(--color-ink);
		font-weight: 500;
	}
</style>
