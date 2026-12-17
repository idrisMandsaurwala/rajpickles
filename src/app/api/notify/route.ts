import { NextResponse } from 'next/server'
import type { Prisma } from '@prisma/client'
import prisma from '@/lib/prisma'

export const runtime = 'nodejs'

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

function isValidPhone(phone: string) {
  // Accept simple E.164 or local formats; refine later as needed
  return /^[+]?\d[\d\s-]{6,}$/.test(phone)
}

export async function POST(req: Request) {
  try {
    const { productId, email, phone } = await req.json()

    if (!productId || typeof productId !== 'string') {
      return NextResponse.json({ error: 'Missing productId' }, { status: 400 })
    }

    if ((!email || typeof email !== 'string') && (!phone || typeof phone !== 'string')) {
      return NextResponse.json({ error: 'Provide email or phone' }, { status: 400 })
    }

    if (email && !isValidEmail(email)) {
      return NextResponse.json({ error: 'Invalid email' }, { status: 400 })
    }
    if (phone && !isValidPhone(phone)) {
      return NextResponse.json({ error: 'Invalid phone' }, { status: 400 })
    }

    const product = await prisma.product.findUnique({ where: { id: productId }, select: { name: true } })
    if (!product) {
      return NextResponse.json({ error: 'Unknown product' }, { status: 404 })
    }

    // Upsert-ish: avoid duplicate pending entries for the same product/email or product/phone
    const contactMatches: Prisma.AvailabilitySubscriptionWhereInput[] = []
    if (email) contactMatches.push({ email })
    if (phone) contactMatches.push({ phone })

    const existing = await prisma.availabilitySubscription.findFirst({
      where: {
        productId,
        status: 'pending',
        OR: contactMatches
      }
    })

    if (existing) {
      return NextResponse.json({ success: true, duplicate: true })
    }

    await prisma.availabilitySubscription.create({
      data: { productId, email: email || null, phone: phone || null }
    })

    return NextResponse.json({ success: true, productName: product.name })
  } catch (err) {
    console.error('notify POST error', err)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
