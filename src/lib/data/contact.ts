export interface ContactConfig {
	/**
	 * Public intake endpoint for the contact form.
	 *
	 * This site is statically built, so there is no server here to post to.
	 * Submissions go cross-origin to the custom email inbox app, which stores them
	 * directly as inbox messages (no Resend round trip). Two things have to line
	 * up for a submission to succeed: this URL, and that app's
	 * `CONTACT_ALLOWED_ORIGINS` allowlist including this site's origin.
	 */
	submitUrl: string;
}

export const contact: ContactConfig = {
	submitUrl: 'https://mail.caseynazelrod.com/api/contact'
};
