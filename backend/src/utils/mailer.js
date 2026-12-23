// Sends transactional email over HTTPS. SMTP is avoided on purpose: free hosts such as Render block SMTP ports.
// Pick a provider with environment variables:
//   BREVO_API_KEY   (works with a verified single sender address, no domain needed)
//   RESEND_API_KEY  (needs a verified domain to email anyone but yourself)
// With neither set, the message is printed to the server log, which is handy while developing.

const FROM_EMAIL = () => process.env.MAIL_FROM_EMAIL || process.env.MAIL_FROM || ''
const FROM_NAME = () => process.env.MAIL_FROM_NAME || 'Kudos'

async function post(url, headers, body) {
  const response = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body), signal: AbortSignal.timeout(15000) })
  if (!response.ok) throw new Error(`Email provider answered ${response.status}: ${(await response.text()).slice(0, 300)}`)
}

export async function sendMail({ to, subject, text, html }) {
  const from = FROM_EMAIL()
  if (process.env.BREVO_API_KEY && from) {
    return post('https://api.brevo.com/v3/smtp/email', { 'api-key': process.env.BREVO_API_KEY }, {
      sender: { name: FROM_NAME(), email: from }, to: [{ email: to }], subject, textContent: text, htmlContent: html,
    })
  }
  if (process.env.RESEND_API_KEY && from) {
    return post('https://api.resend.com/emails', { Authorization: `Bearer ${process.env.RESEND_API_KEY}` }, {
      from: `${FROM_NAME()} <${from}>`, to: [to], subject, text, html,
    })
  }
  if (process.env.NODE_ENV === 'production') throw new Error('No email provider is configured (set BREVO_API_KEY or RESEND_API_KEY, and MAIL_FROM_EMAIL).')
  console.log(`\n[mail, not sent: no provider configured]\nTo: ${to}\nSubject: ${subject}\n${text}\n`)
}
