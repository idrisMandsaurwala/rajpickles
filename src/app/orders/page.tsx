import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import prisma from '@/lib/prisma'
import { getCurrentUser } from '@/lib/session'
import { formatPrice } from '@/lib/pricing'
import { formatOrderDate, orderReference } from '@/lib/order-status'
import OrderStatusBadge from '@/components/OrderStatusBadge'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'My Orders | RajPickles',
  robots: { index: false },
}

export default async function OrdersPage() {
  const user = await getCurrentUser()
  if (!user) redirect('/auth/signin?callbackUrl=/orders')

  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
    include: { items: { select: { quantity: true } } },
  })

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-green-600 text-white py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold">My Orders</h1>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {orders.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600 mb-6">You have not placed any orders yet.</p>
            <Link href="/shop" className="bg-green-600 text-white px-8 py-3 rounded-lg hover:bg-green-700 transition-colors inline-block">
              Start Shopping
            </Link>
          </div>
        ) : (
          <ul className="space-y-4">
            {orders.map(order => {
              const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0)
              return (
                <li key={order.id}>
                  <Link
                    href={`/orders/${order.id}`}
                    className="block bg-white rounded-lg shadow-sm border border-gray-200 p-5 hover:border-green-500 transition-colors"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-semibold text-gray-800">Order {orderReference(order.id)}</p>
                        <p className="text-sm text-gray-500">
                          {formatOrderDate(order.createdAt)} · {itemCount} {itemCount === 1 ? 'item' : 'items'}
                        </p>
                      </div>
                      <div className="flex items-center gap-4">
                        <OrderStatusBadge status={order.status} />
                        <span className="text-lg font-bold text-green-600">{formatPrice(order.total)}</span>
                      </div>
                    </div>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}
