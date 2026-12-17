import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import prisma from '@/lib/prisma'
import { getCurrentUser } from '@/lib/session'
import { formatPrice } from '@/lib/pricing'
import {
  ORDER_STATUSES,
  ORDER_STATUS_LABELS,
  formatOrderDate,
  isOrderStatus,
  orderReference,
} from '@/lib/order-status'
import OrderStatusBadge from '@/components/OrderStatusBadge'
import OrderStatusControl from './OrderStatusControl'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Orders (Admin) | RajPickles',
  robots: { index: false },
}

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>
}) {
  const user = await getCurrentUser()
  if (!user) redirect('/auth/signin?callbackUrl=/admin/orders')
  if (user.role !== 'admin') notFound()

  const { status } = await searchParams
  const filter = isOrderStatus(status) ? status : undefined

  const [orders, counts] = await Promise.all([
    prisma.order.findMany({
      where: filter ? { status: filter } : {},
      orderBy: { createdAt: 'desc' },
      take: 200,
      include: { items: true },
    }),
    prisma.order.groupBy({ by: ['status'], _count: { _all: true } }),
  ])

  const countFor = (s: string) => counts.find(c => c.status === s)?._count._all ?? 0
  const totalCount = counts.reduce((sum, c) => sum + c._count._all, 0)

  const tabs = [
    { href: '/admin/orders', label: 'All', count: totalCount, active: !filter },
    ...ORDER_STATUSES.map(s => ({
      href: `/admin/orders?status=${s}`,
      label: ORDER_STATUS_LABELS[s],
      count: countFor(s),
      active: filter === s,
    })),
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-green-700 text-white py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold">Orders</h1>
          <p className="text-green-100 mt-2">
            Move each order along as you prepare and deliver it. Marking an order delivered records the cash as paid;
            cancelling puts its items back into stock.
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <nav className="flex flex-wrap gap-2 mb-6">
          {tabs.map(tab => (
            <Link
              key={tab.href}
              href={tab.href}
              className={`px-4 py-2 rounded-full text-sm font-medium ${
                tab.active ? 'bg-green-600 text-white' : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-100'
              }`}
            >
              {tab.label} ({tab.count})
            </Link>
          ))}
        </nav>

        {orders.length === 0 ? (
          <p className="text-gray-600 py-12 text-center">No orders here yet.</p>
        ) : (
          <ul className="space-y-4">
            {orders.map(order => (
              <li key={order.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <Link href={`/orders/${order.id}`} className="text-lg font-semibold text-gray-800 hover:text-green-700">
                      Order {orderReference(order.id)}
                    </Link>
                    <p className="text-sm text-gray-500">{formatOrderDate(order.createdAt)}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-4">
                    <OrderStatusBadge status={order.status} />
                    <OrderStatusControl orderId={order.id} status={isOrderStatus(order.status) ? order.status : 'pending'} />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 text-sm">
                  <div>
                    <h3 className="font-semibold text-gray-700 mb-1">Customer</h3>
                    <p className="text-gray-700">{order.customerName}</p>
                    <p className="text-gray-700">
                      <a href={`tel:${order.phone.replace(/[^\d+]/g, '')}`} className="text-green-700 hover:underline">{order.phone}</a>
                    </p>
                    <p className="text-gray-500 break-all">{order.customerEmail}</p>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-700 mb-1">Deliver to</h3>
                    <address className="not-italic text-gray-700">
                      {order.addressLine1}<br />
                      {order.addressLine2 && <>{order.addressLine2}<br /></>}
                      {order.city} {order.postcode}
                    </address>
                    {order.deliveryNotes && <p className="text-gray-500 mt-1">Notes: {order.deliveryNotes}</p>}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-700 mb-1">Items</h3>
                    <ul className="space-y-1">
                      {order.items.map(item => (
                        <li key={item.id} className="text-gray-700">
                          {item.productName}: {item.weight} × {item.quantity}
                          {item.packagingNote && <span className="block text-gray-500">Packaging: {item.packagingNote}</span>}
                        </li>
                      ))}
                    </ul>
                    <p className="mt-2 font-semibold text-gray-800">
                      {order.status === 'cancelled'
                        ? `${formatPrice(order.total)}: cancelled, nothing to collect`
                        : order.paidAt
                          ? `${formatPrice(order.total)} paid in cash ${formatOrderDate(order.paidAt)}`
                          : `Collect ${formatPrice(order.total)} in cash`}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
