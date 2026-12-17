// Admin API to update product - automatically triggers notifications when stock becomes available
import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { sendEmail, sendSms } from '@/lib/notify'

export const runtime = 'nodejs'

export async function POST(req: Request) {
  try {
    // Authentication check
    const adminToken = req.headers.get('x-admin-token')
    if (!process.env.ADMIN_NOTIFY_TOKEN || adminToken !== process.env.ADMIN_NOTIFY_TOKEN) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { productId, stock, comingSoon } = await req.json()

    if (!productId || typeof productId !== 'string') {
      return NextResponse.json({ error: 'Missing productId' }, { status: 400 })
    }

    // Check if product is transitioning to available (stock > 0 and not coming soon)
    const wasUnavailable = stock > 0 && !comingSoon
    
    if (wasUnavailable) {
      // Find all pending subscriptions for this product
      const subs = await prisma.availabilitySubscription.findMany({
        where: { productId, status: 'pending' },
        orderBy: { createdAt: 'asc' }
      })

      const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
      const productUrl = `${baseUrl}/product/${productId}`

      let emailed = 0
      let smsSent = 0

      // Send notifications to all subscribers
      for (const sub of subs) {
        try {
          if (sub.email) {
            await sendEmail(
              sub.email,
              'Product is now available — RajPickles',
              `<div style="font-family: Arial, sans-serif; line-height: 1.6;">
                <h2>Good news!</h2>
                <p>The product you requested is now available.</p>
                <p><a href="${productUrl}" style="display: inline-block; background: #16a34a; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 16px 0;">Shop Now</a></p>
                <p>Thank you for choosing RajPickles!</p>
              </div>`,
              `Good news! The product you requested is now available. Shop now: ${productUrl}`
            )
            emailed++
          }

          if (sub.phone) {
            await sendSms(
              sub.phone,
              `🎉 RajPickles: The product you requested is back in stock! Order now: ${productUrl}`
            )
            smsSent++
          }

          // Mark as sent
          await prisma.availabilitySubscription.update({
            where: { id: sub.id },
            data: { status: 'sent', sentAt: new Date() }
          })
        } catch (err) {
          console.error('Error sending notification to subscriber', sub.id, err)
          await prisma.availabilitySubscription.update({
            where: { id: sub.id },
            data: { status: 'failed' }
          }).catch(() => {})
        }
      }

      return NextResponse.json({
        success: true,
        productId,
        stock,
        notificationsSent: { emailed, smsSent, total: subs.length }
      })
    }

    return NextResponse.json({
      success: true,
      productId,
      stock,
      notificationsSent: { emailed: 0, smsSent: 0, total: 0 }
    })
  } catch (err) {
    console.error('Admin product update error:', err)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
