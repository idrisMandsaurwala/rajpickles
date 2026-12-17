import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { sendEmail, sendSms } from '@/lib/notify'

export const runtime = 'nodejs'

export async function POST(req: Request) {
  try {
    const secret = process.env.ADMIN_NOTIFY_TOKEN
    const header = req.headers.get('x-admin-token')
    if (!secret || header !== secret) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { productId, dryRun } = await req.json()
    if (!productId || typeof productId !== 'string') {
      return NextResponse.json({ error: 'Missing productId' }, { status: 400 })
    }

    const subs = await prisma.availabilitySubscription.findMany({
      where: { productId, status: 'pending' },
      take: 500,
      orderBy: { createdAt: 'asc' }
    })

    let emailed = 0
    let smsSent = 0

    for (const s of subs) {
      try {
        if (dryRun) continue
        if (s.email) {
          await sendEmail(
            s.email,
            'Product is now available — RajPickles',
            `<p>Good news! The product you requested is now available: <strong>${productId}</strong>.</p><p>Visit: <a href="${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/product/${productId}">View Product</a></p>`,
            `Good news! The product you requested is now available: ${productId}. Visit: ${(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000')}/product/${productId}`
          )
          emailed++
        }
        if (s.phone) {
          await sendSms(
            s.phone,
            `RajPickles: The product you requested is now available: ${productId}. ${(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000')}/product/${productId}`
          )
          smsSent++
        }

        await prisma.availabilitySubscription.update({
          where: { id: s.id },
          data: { status: 'sent', sentAt: new Date() }
        })
      } catch (err) {
        console.error('notify trigger error for sub', s.id, err)
        await prisma.availabilitySubscription.update({
          where: { id: s.id },
          data: { status: 'failed' }
        })
      }
    }

    return NextResponse.json({ success: true, total: subs.length, emailed, smsSent, dryRun: !!dryRun })
  } catch (err) {
    console.error('notify trigger POST error', err)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
