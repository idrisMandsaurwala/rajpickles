import { NextResponse } from 'next/server'
import { sendEmail } from '@/lib/notify'

export const runtime = 'nodejs' // ensure Node runtime for form handling

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

export async function POST(request: Request) {
  try {
    const { name, email, message } = await request.json()

    // Basic validation
    if (!name || typeof name !== 'string' || name.trim().length === 0 || name.length > 80) {
      return NextResponse.json({ error: 'Invalid name' }, { status: 400, headers: { 'Cache-Control': 'no-store' } })
    }
    if (!email || typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 120) {
      return NextResponse.json({ error: 'Invalid email' }, { status: 400, headers: { 'Cache-Control': 'no-store' } })
    }
    if (!message || typeof message !== 'string' || message.trim().length === 0 || message.length > 2000) {
      return NextResponse.json({ error: 'Invalid message' }, { status: 400, headers: { 'Cache-Control': 'no-store' } })
    }

    // Prepare email via Resend HTTP API (no extra dependency)
    const TO = process.env.CONTACT_TO_EMAIL
    const emailProviderConfigured = (
      (process.env.SENDGRID_API_KEY && process.env.SENDGRID_FROM_EMAIL) ||
      process.env.RESEND_API_KEY
    )

    // Always log receipt for traceability
    console.log('Contact message received:', { name, email, message })

    if (!emailProviderConfigured || !TO) {
      // Graceful fallback if email is not configured
      return NextResponse.json(
        { success: true, queued: false, info: 'Email not configured; message logged on server.' },
        { status: 200, headers: { 'Cache-Control': 'no-store' } }
      )
    }

    const subject = `New Contact Message from ${name} — RajPickles`
    const safeName = escapeHtml(name)
    const safeEmail = escapeHtml(email)
    const safeMessage = escapeHtml(message)

    const html = `
      <div style="font-family: Arial, sans-serif; line-height: 1.6;">
        <h2>New Contact Message</h2>
        <p><strong>Name:</strong> ${safeName}</p>
        <p><strong>Email:</strong> ${safeEmail}</p>
        <p><strong>Message:</strong></p>
        <pre style="white-space: pre-wrap; background:#f7f7f7; padding:12px; border-radius:8px;">${safeMessage}</pre>
      </div>
    `
    const text = `New Contact Message\nName: ${name}\nEmail: ${email}\nMessage:\n${message}`

    try {
      await sendEmail(TO, subject, html, text)
    } catch (e) {
      console.error('Email provider error:', e)
      return NextResponse.json({ error: 'Failed to send email' }, { status: 502, headers: { 'Cache-Control': 'no-store' } })
    }

    return NextResponse.json({ success: true }, { status: 200, headers: { 'Cache-Control': 'no-store' } })
  } catch (error) {
    console.error('Contact API error:', error)
    return NextResponse.json({ error: 'Bad request' }, { status: 400, headers: { 'Cache-Control': 'no-store' } })
  }
}
