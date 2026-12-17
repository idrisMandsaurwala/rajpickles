// Lets an admin move an order through its statuses. Cancelling puts the items back into stock.
import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getAdminUser } from '@/lib/session'
import { isOrderStatus } from '@/lib/order-status'

export const runtime = 'nodejs'

class StatusChangeError extends Error {}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ orderId: string }> }
) {
  try {
    const admin = await getAdminUser()
    if (!admin) {
      return NextResponse.json({ error: 'Admins only' }, { status: 403 })
    }

    const { orderId } = await params
    const body = await request.json().catch(() => null)
    const status = body?.status
    if (!isOrderStatus(status)) {
      return NextResponse.json({ error: 'Unknown status' }, { status: 400 })
    }

    const order = await prisma.$transaction(async (tx) => {
      const current = await tx.order.findUnique({ where: { id: orderId }, include: { items: true } })
      if (!current) throw new StatusChangeError('Order not found')
      if (current.status === status) return current
      if (current.status === 'cancelled') {
        throw new StatusChangeError('A cancelled order cannot be changed. Ask the customer to order again.')
      }
      if (current.status === 'delivered' && status === 'cancelled') {
        throw new StatusChangeError('A delivered order cannot be cancelled.')
      }

      if (status === 'cancelled') {
        for (const item of current.items) {
          await tx.product.update({
            where: { id: item.productId },
            data: { stock: { increment: item.stockUnits } },
          })
        }
      }

      return tx.order.update({
        where: { id: orderId },
        data: {
          status,
          // Cash is collected on delivery
          paidAt: status === 'delivered' ? new Date() : null,
        },
      })
    })

    return NextResponse.json({ id: order.id, status: order.status })
  } catch (error) {
    if (error instanceof StatusChangeError) {
      const notFound = error.message === 'Order not found'
      return NextResponse.json({ error: error.message }, { status: notFound ? 404 : 400 })
    }
    console.error('Order status update error:', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
