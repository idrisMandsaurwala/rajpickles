// Places a cash-on-delivery order for the signed-in customer
import { NextResponse, after } from 'next/server'
import { getCurrentUser } from '@/lib/session'
import {
  CheckoutError,
  parseCartLines,
  parseDeliveryDetails,
  placeOrder,
  sendOrderEmails,
} from '@/lib/orders'

export const runtime = 'nodejs'

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user?.email) {
      return NextResponse.json({ error: 'Please sign in to place an order' }, { status: 401 })
    }

    const body = await request.json().catch(() => null)

    const lines = parseCartLines(body?.items)
    if (!lines.ok) {
      return NextResponse.json({ error: lines.error }, { status: 400 })
    }

    const delivery = parseDeliveryDetails(body?.delivery)
    if (!delivery.ok) {
      return NextResponse.json({ error: delivery.error }, { status: 400 })
    }

    const order = await placeOrder({ id: user.id, email: user.email }, lines.value, delivery.value)

    // Send the emails after the response, so the customer is not kept waiting
    after(() => sendOrderEmails(order))

    return NextResponse.json({ orderId: order.id }, { status: 201 })
  } catch (error) {
    if (error instanceof CheckoutError) {
      return NextResponse.json(
        { error: 'Some items in your cart cannot be ordered', problems: error.problems },
        { status: 409 }
      )
    }
    console.error('Place order error:', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
