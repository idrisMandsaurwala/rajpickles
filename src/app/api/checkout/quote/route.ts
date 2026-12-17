// Prices the cart from the database, so checkout shows current prices and any stock problems
import { NextResponse } from 'next/server'
import { parseCartLines, priceCart } from '@/lib/orders'

export const runtime = 'nodejs'

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null)
    const lines = parseCartLines(body?.items)
    if (!lines.ok) {
      return NextResponse.json({ error: lines.error }, { status: 400 })
    }

    const quote = await priceCart(lines.value)
    return NextResponse.json(quote, { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) {
    console.error('Checkout quote error:', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
