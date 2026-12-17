// Admin API to update a product's stock and "coming soon" flag.
// When the product can be bought after the update, everyone waiting for it is emailed and/or texted.
import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { sendEmail, sendSms } from '@/lib/notify'
import { isPurchasable } from '@/lib/pricing'
import { escapeHtml } from '@/lib/html'

export const runtime = 'nodejs'

export async function POST(req: Request) {
  try {
    // Authentication check
    const adminToken = req.headers.get('x-admin-token')
    if (!process.env.ADMIN_NOTIFY_TOKEN || adminToken !== process.env.ADMIN_NOTIFY_TOKEN) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json().catch(() => null)
    const productId = body?.productId
    const stock = body?.stock
    const comingSoon = body?.comingSoon

    if (!productId || typeof productId !== 'string') {
      return NextResponse.json({ error: 'Missing productId' }, { status: 400 })
    }
    if (stock !== undefined && (typeof stock !== 'number' || !Number.isInteger(stock) || stock < 0)) {
      return NextResponse.json({ error: 'stock must be a whole number of packs, 0 or more' }, { status: 400 })
    }
    if (comingSoon !== undefined && typeof comingSoon !== 'boolean') {
      return NextResponse.json({ error: 'comingSoon must be true or false' }, { status: 400 })
    }

    const existing = await prisma.product.findUnique({ where: { id: productId }, select: { id: true } })
    if (!existing) {
      return NextResponse.json({ error: 'Unknown product' }, { status: 404 })
    }

    const product = await prisma.product.update({
      where: { id: productId },
      data: { stock, isComingSoon: comingSoon },
    })

    if (!isPurchasable(product)) {
      return NextResponse.json({
        success: true,
        productId,
        stock: product.stock,
        comingSoon: product.isComingSoon,
        notificationsSent: { emailed: 0, smsSent: 0, total: 0 }
      })
    }

    // Find all pending subscriptions for this product
    const subs = await prisma.availabilitySubscription.findMany({
      where: { productId, status: 'pending' },
      orderBy: { createdAt: 'asc' }
    })

    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
    const productUrl = `${baseUrl}/product/${productId}`
    const productName = escapeHtml(product.name)

    let emailed = 0
    let smsSent = 0

    // Send notifications to all subscribers
    for (const sub of subs) {
      try {
        if (sub.email) {
          await sendEmail(
            sub.email,
            `${product.name} is back in stock — RajPickles`,
            `<div style="font-family: Arial, sans-serif; line-height: 1.6;">
              <h2>Good news!</h2>
              <p><strong>${productName}</strong>, which you asked about, is now available.</p>
              <p><a href="${productUrl}" style="display: inline-block; background: #16a34a; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 16px 0;">Shop Now</a></p>
              <p>Thank you for choosing RajPickles!</p>
            </div>`,
            `Good news! ${product.name} is now available. Shop now: ${productUrl}`
          )
          emailed++
        }

        if (sub.phone) {
          await sendSms(
            sub.phone,
            `RajPickles: ${product.name} is back in stock! Order now: ${productUrl}`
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
      stock: product.stock,
      comingSoon: product.isComingSoon,
      notificationsSent: { emailed, smsSent, total: subs.length }
    })
  } catch (err) {
    console.error('Admin product update error:', err)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
