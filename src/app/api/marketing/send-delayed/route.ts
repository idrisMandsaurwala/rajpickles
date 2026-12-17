// Cron endpoint to send delayed marketing SMS/email to visitors
// Call this periodically (e.g., every hour) via Vercel Cron or external cron
import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { sendEmail, sendSms } from '@/lib/notify'
import en from '@/locales/en.json'

export const runtime = 'nodejs'

export async function POST(req: Request) {
  try {
    // Auth check
    const cronSecret = req.headers.get('x-cron-secret')
    if (!process.env.CRON_SECRET || cronSecret !== process.env.CRON_SECRET) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'

    // Find visitors who haven't received marketing and visited 30+ minutes ago
    const thirtyMinutesAgo = new Date(Date.now() - 30 * 60 * 1000)
    
    const visitors = await prisma.visitorEngagement.findMany({
      where: {
        marketingSent: false,
        lastVisit: { lte: thirtyMinutesAgo },
        OR: [
          { phone: { not: null } },
          { email: { not: null } }
        ]
      },
      take: 50, // Process in batches
      orderBy: { lastVisit: 'asc' }
    })

    let sent = 0
    const messages = [en.marketing.sms1, en.marketing.sms2]

    for (const visitor of visitors) {
      try {
        // Pick a random message
        const message = messages[Math.floor(Math.random() * messages.length)]
        const fullMessage = message.replace('{{url}}', `${baseUrl}/shop`)

        if (visitor.phone) {
          await sendSms(visitor.phone, fullMessage)
          sent++
        } else if (visitor.email) {
          await sendEmail(
            visitor.email,
            en.marketing.emailSubject,
            `<div style="font-family: Arial, sans-serif; line-height: 1.6;">
              <h2>Craving authentic flavors?</h2>
              <p>${message.replace('{{url}}', '')}</p>
              <p><a href="${baseUrl}/shop" style="display: inline-block; background: #16a34a; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 16px 0;">Shop Now</a></p>
              <p>— RajPickles Team</p>
            </div>`,
            message.replace('{{url}}', `${baseUrl}/shop`)
          )
          sent++
        }

        // Mark as sent
        await prisma.visitorEngagement.update({
          where: { id: visitor.id },
          data: { marketingSent: true }
        })
      } catch (err) {
        console.error('Error sending marketing to visitor', visitor.id, err)
      }
    }

    return NextResponse.json({
      success: true,
      processed: visitors.length,
      sent
    })
  } catch (err) {
    console.error('Marketing send error:', err)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
