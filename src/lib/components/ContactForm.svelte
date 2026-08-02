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
	<p class="font-mono text-sm text-green-bright" role="status">
		$ message sent — thanks, {name || 'friend'}. I'll get back to you soon.
	</p>
{:else}
	<form class="max-w-md space-y-4 font-mono text-sm" onsubmit={handleSubmit}>
		<div>
			<label for="contact-name" class="block text-text-muted">Name</label>
			<input
				id="contact-name"
				type="text"
				required
				bind:value={name}
				disabled={status === 'submitting'}
				class="mt-1 w-full border border-green bg-transparent px-3 py-2 text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-bright"
			/>
		</div>

		<div>
			<label for="contact-email" class="block text-text-muted">Email</label>
			<input
				id="contact-email"
				type="email"
				required
				bind:value={email}
				disabled={status === 'submitting'}
				class="mt-1 w-full border border-green bg-transparent px-3 py-2 text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-bright"
			/>
		</div>

		<div>
			<label for="contact-message" class="block text-text-muted">Message</label>
			<textarea
				id="contact-message"
				required
				rows="4"
				bind:value={message}
				disabled={status === 'submitting'}
				class="mt-1 w-full border border-green bg-transparent px-3 py-2 text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-bright"
			></textarea>
		</div>

		<div class="hidden" aria-hidden="true">
			<label for="contact-website">Website</label>
			<input
				id="contact-website"
				type="text"
				tabindex="-1"
				autocomplete="off"
				bind:value={website}
			/>
		</div>

		<button
			type="submit"
			disabled={status === 'submitting'}
			class="btn-shadow-hover border border-green-bright px-4 py-2 text-green-bright focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-bright"
		>
			{status === 'submitting' ? 'Sending…' : 'Send'}
		</button>

		{#if status === 'error'}
			<p class="text-purple" role="alert">{errorMessage}</p>
		{/if}
	</form>
{/if}
