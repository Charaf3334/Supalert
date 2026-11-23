type Tone = 'danger' | 'success' | 'warning'

interface Row
{
	label: string
	value: string
	href?: string
	tone?: Tone
}

interface EmailOptions
{
	preview: string
	title: string
	body: string
	rows: Row[]
	note?: string
}

const font = `'DM Sans', -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif`

const tones: Record<Tone, string> = {
	danger: '#dc2626',
	success: '#16a34a',
	warning: '#ca8a04',
}

const logo = `<a href="https://supalert.co" style="text-decoration: none;">
	<table role="presentation" cellpadding="0" cellspacing="0" border="0">
		<tr>
			<td style="vertical-align: middle; padding-right: 8px;">
				<img src="https://cdn.supalert.co/images/icon.png" alt="Supalert" width="24" height="24" style="display: block; border: 0; outline: none;" />
			</td>
			<td class="t-title" style="vertical-align: middle; font-family: ${font}; font-size: 16px; font-weight: 600; line-height: 24px; color: #0a0a0a;">
				Supalert
			</td>
		</tr>
	</table>
</a>`

const styles = `<style>
	@media (prefers-color-scheme: dark) {
		.bg-page { background-color: #0a0a0a !important; }
		.bg-card { background-color: #0f0f0f !important; }
		.bd { border-color: #262626 !important; }
		.t-title { color: #ffffff !important; }
		.t-body { color: #a3a3a3 !important; }
		.t-muted { color: #737373 !important; }
		.t-value { color: #d4d4d4 !important; }
		.t-foot { color: #525252 !important; }
		.tone-danger { color: #ef4444 !important; }
		.tone-success { color: #22c55e !important; }
		.tone-warning { color: #eab308 !important; }
	}
</style>`

function escapeHtml(value: string) {
	return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')
}

function renderRow({ label, value, href, tone }: Row, last: boolean) {
	const border = last ? '' : 'border-bottom: 1px solid #e5e5e5;'
	const cls = tone ? `tone-${tone}` : 't-value'
	const color = tone ? tones[tone] : '#262626'
	const text = escapeHtml(value)
	const content = href ? `<a href="${escapeHtml(href)}" class="${cls}" style="color: ${color}; text-decoration: none;">${text}</a>` : `<span class="${cls}" style="color: ${color};">${text}</span>`
	return `<tr>
			<td class="bd t-muted" style="padding: 10px 12px 10px 16px; ${border} font-family: ${font}; font-size: 14px; line-height: 20px; color: #737373; white-space: nowrap; width: 1%;">${escapeHtml(label)}</td>
			<td class="bd" align="right" style="padding: 10px 16px 10px 12px; ${border} font-family: ${font}; font-size: 14px; line-height: 20px; word-break: break-word; overflow-wrap: anywhere;">${content}</td>
		</tr>`
}

function renderEmail({ preview, title, body, rows, note }: EmailOptions) {
	const time = new Date().toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }) + ' UTC'
	const year = new Date().getFullYear()
	const details = rows.map((row, i) => renderRow(row, i === rows.length - 1)).join('')

	return `<!DOCTYPE html>
		<html>
		<head>
			<meta charset="utf-8" />
			<meta name="viewport" content="width=device-width, initial-scale=1" />
			<meta name="color-scheme" content="light dark" />
			<meta name="supported-color-schemes" content="light dark" />
			<link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&display=swap" rel="stylesheet" />
			${styles}
		</head>
		<body class="bg-page" style="margin: 0; padding: 0; background-color: #f5f5f5;" bgcolor="#f5f5f5">
			<div style="display: none; max-height: 0; overflow: hidden; opacity: 0; color: #f5f5f5;">${escapeHtml(preview.slice(0, 100))}</div>
			<table class="bg-page" role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f5f5f5;" bgcolor="#f5f5f5">
				<tr>
					<td align="center" style="padding: 24px 12px;">
						<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width: 520px;">
							<tr>
								<td style="padding-bottom: 24px;">
									${logo}
								</td>
							</tr>
							<tr>
								<td>
									<table class="bd bg-card" role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse: separate; border: 1px solid #e5e5e5; border-radius: 8px; background-color: #ffffff;" bgcolor="#ffffff">
										<tr>
											<td class="bd" style="padding: 12px 20px; border-bottom: 1px solid #e5e5e5;">
												<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
													<tr>
														<td class="t-muted" style="font-family: ${font}; font-size: 12px; line-height: 16px; color: #737373;">
															From <span class="t-value" style="color: #262626;">Supalert</span>
														</td>
														<td class="t-muted" align="right" style="font-family: ${font}; font-size: 12px; line-height: 16px; color: #737373; white-space: nowrap;">
															${time}
														</td>
													</tr>
												</table>
											</td>
										</tr>
										<tr>
											<td style="padding: 20px;">
												<p class="t-title" style="margin: 0 0 16px 0; font-family: ${font}; font-size: 14px; line-height: 20px; font-weight: 500; color: #0a0a0a;">
													${escapeHtml(title)}
												</p>
												<p class="t-body" style="margin: 0 0 16px 0; font-family: ${font}; font-size: 14px; line-height: 22px; color: #525252;">
													${escapeHtml(body).replace(/\r?\n/g, '<br />')}
												</p>
												<table class="bd" role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse: separate; border: 1px solid #e5e5e5; border-radius: 6px;">
													${details}
												</table>
											</td>
										</tr>
									</table>
								</td>
							</tr>
							<tr>
								<td class="t-foot" align="center" style="padding-top: 24px; font-family: ${font}; font-size: 12px; line-height: 18px; color: #a3a3a3;">
									${note ? `${escapeHtml(note)}<br />` : ''}<span>&copy; ${year} Supalert. All rights reserved.</span>
								</td>
							</tr>
						</table>
					</td>
				</tr>
			</table>
		</body>
		</html>`
}

export const contactEmail = (email: string, message: string) => renderEmail({
	preview: message,
	title: 'New contact message',
	body: message,
	rows: [
		{ label: 'Email', value: email, href: `mailto:${email}` },
		{ label: 'Source', value: 'Contact form' },
	],
})

export const monitorDownEmail = (name: string, url: string) => renderEmail({
	preview: `${name} did not respond to the last check`,
	title: `${name} is down`,
	body: 'The service did not respond to the last check. You may want to take a look before your users notice.',
	rows: [
		{ label: 'Service', value: name },
		{ label: 'URL', value: url, href: url },
		{ label: 'Status', value: 'Down', tone: 'danger' },
	],
	note: 'You are receiving this because you added this service to Supalert.',
})

export const monitorUpEmail = (name: string, url: string, downtime: string | null) => renderEmail({
	preview: `${name} is responding again`,
	title: `${name} is back up`,
	body: 'The service is responding again. We will keep checking and let you know if anything changes.',
	rows: [
		{ label: 'Service', value: name },
		{ label: 'URL', value: url, href: url },
		{ label: 'Status', value: 'Operational', tone: 'success' },
		...(downtime ? [{ label: 'Downtime', value: downtime }] : []),
	],
	note: 'You are receiving this because you added this service to Supalert.',
})