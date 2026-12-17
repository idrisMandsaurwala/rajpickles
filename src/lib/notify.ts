export async function sendEmail(to: string, subject: string, html: string, text?: string) {
  // Prefer SendGrid if configured
  const sgApiKey = process.env.SENDGRID_API_KEY
  const sgFrom = process.env.SENDGRID_FROM_EMAIL
  if (sgApiKey && sgFrom) {
    const res = await fetch('https://api.sendgrid.com/v3/mail/send', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${sgApiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        personalizations: [{ to: [{ email: to }] }],
        from: { email: sgFrom },
        subject,
        content: [
          { type: 'text/plain', value: text || '' },
          { type: 'text/html', value: html }
        ]
      })
    })

    if (res.status !== 202) {
      const err = await res.text().catch(() => '')
      throw new Error(`SendGrid error ${res.status}: ${err}`)
    }
    return
  }

  // Fallback to Resend if available
  const resendKey = process.env.RESEND_API_KEY
  const from = process.env.CONTACT_FROM_EMAIL || 'no-reply@rajpickles.example'
  if (resendKey) {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${resendKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ from, to: [to], subject, html, text })
    })

    if (!res.ok) {
      const err = await res.text().catch(() => '')
      throw new Error(`Resend error ${res.status}: ${err}`)
    }
    return
  }

  throw new Error('No email provider configured (SENDGRID_API_KEY or RESEND_API_KEY)')
}

export async function sendSms(to: string, body: string) {
  const sid = process.env.TWILIO_ACCOUNT_SID
  const token = process.env.TWILIO_AUTH_TOKEN
  const from = process.env.TWILIO_FROM_PHONE

  if (!sid || !token || !from) throw new Error('Twilio env vars not configured')

  const url = `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(sid)}/Messages.json`
  const form = new URLSearchParams()
  form.append('To', to)
  form.append('From', from)
  form.append('Body', body)

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': 'Basic ' + Buffer.from(`${sid}:${token}`).toString('base64'),
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: form.toString()
  })

  if (!res.ok) {
    const err = await res.text().catch(() => '')
    throw new Error(`Twilio error ${res.status}: ${err}`)
  }
}
