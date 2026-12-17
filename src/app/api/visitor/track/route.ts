// API to track visitor engagement for delayed marketing
import { NextResponse } from 'next/server'
import type { Prisma } from '@prisma/client'
import prisma from '@/lib/prisma'

export const runtime = 'nodejs'

export async function POST(req: Request) {
  try {
    const { phone, email, sessionId, productViewed } = await req.json()

    if (!phone && !email && !sessionId) {
      return NextResponse.json({ error: 'At least one identifier required' }, { status: 400 })
    }

    // Upsert visitor engagement record
    const where: Prisma.VisitorEngagementWhereInput = {}
    if (phone) where.phone = phone
    else if (email) where.email = email
    else if (sessionId) where.sessionId = sessionId

    const existing = await prisma.visitorEngagement.findFirst({ where })

    if (existing) {
      // Update existing record
      await prisma.visitorEngagement.update({
        where: { id: existing.id },
        data: {
          lastVisit: new Date(),
          productViewed: productViewed || existing.productViewed
        }
      })
    } else {
      // Create new record
      await prisma.visitorEngagement.create({
        data: {
          phone: phone || null,
          email: email || null,
          sessionId: sessionId || null,
          productViewed: productViewed || null,
          lastVisit: new Date()
        }
      })
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('Visitor track error:', err)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
