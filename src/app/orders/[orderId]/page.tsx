import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import prisma from '@/lib/prisma'
import { getCurrentUser } from '@/lib/session'
import { formatPrice } from '@/lib/pricing'
import { PAYMENT_METHOD_LABELS, formatOrderDate, orderReference } from '@/lib/order-status'
import OrderStatusBadge from '@/components/OrderStatusBadge'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Your Order | RajPickles',
  robots: { index: false },
}

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ orderId: string }>
  searchParams: Promise<{ placed?: string }>
}) {
  const { orderId } = await params
  const { placed } = await searchParams

  const user = await getCurrentUser()
  if (!user) redirect(`/auth/signin?callbackUrl=${encodeURIComponent(`/orders/${orderId}`)}`)

  const order = await prisma.order.findUnique({ where: { id: orderId }, include: { items: true } })
  // Customers can only see their own orders; admins can see any
  if (!order || (order.userId !== user.id && user.role !== 'admin')) notFound()

  const justPlaced = placed === '1' && order.status === 'pending'

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-green-600 text-white py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold">Order {orderReference(order.id)}</h1>
          <p className="text-green-100 mt-2">Placed {formatOrderDate(order.createdAt)}</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {justPlaced && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-5">
            <h2 className="text-lg font-semibold text-green-800">Thank you! Your order has been placed.</h2>
            <p className="text-green-800 mt-1">
              Please have <strong>{formatPrice(order.total)}</strong> ready in cash when it arrives.
              We will call {order.phone} if we need to check anything.
            </p>
          </div>
        )}

        <section className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h2 className="text-xl font-semibold text-gray-800">Items</h2>
            <OrderStatusBadge status={order.status} />
          </div>
          <ul className="divide-y divide-gray-100">
            {order.items.map(item => (
              <li key={item.id} className="py-3 flex justify-between gap-4">
                <div>
                  <p className="font-medium text-gray-800">{item.productName}</p>
                  <p className="text-sm text-gray-500">
                    {item.weight} × {item.quantity} at {formatPrice(item.unitPrice)} each
                  </p>
                  {item.packagingNote && <p className="text-sm text-gray-500">Packaging: {item.packagingNote}</p>}
                </div>
                <p className="font-medium text-gray-800">{formatPrice(item.lineTotal)}</p>
              </li>
            ))}
          </ul>
          <div className="border-t border-gray-200 mt-2 pt-4 space-y-1">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Delivery</span>
              <span className="text-green-600 font-medium">Free</span>
            </div>
            <div className="flex justify-between text-lg">
              <span className="font-semibold text-gray-800">Total</span>
              <span className="font-bold text-green-600">{formatPrice(order.total)}</span>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <section className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-2">Delivery address</h2>
            <address className="not-italic text-gray-700 leading-relaxed">
              {order.customerName}<br />
              {order.addressLine1}<br />
              {order.addressLine2 && <>{order.addressLine2}<br /></>}
              {order.city}<br />
              {order.postcode}<br />
              {order.phone}
            </address>
            {order.deliveryNotes && <p className="text-sm text-gray-500 mt-2">Notes: {order.deliveryNotes}</p>}
          </section>

          <section className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-2">Payment</h2>
            <p className="text-gray-700">{PAYMENT_METHOD_LABELS[order.paymentMethod] ?? order.paymentMethod}</p>
            <p className="text-sm text-gray-500 mt-1">
              {order.paidAt
                ? `Paid ${formatOrderDate(order.paidAt)}`
                : order.status === 'cancelled'
                  ? 'Nothing to pay: this order was cancelled'
                  : `${formatPrice(order.total)} to pay when your order arrives`}
            </p>
          </section>
        </div>

        <div className="flex flex-wrap gap-4">
          <Link href="/orders" className="text-green-700 hover:text-green-800 font-medium">← All my orders</Link>
          <Link href="/shop" className="text-green-700 hover:text-green-800 font-medium">Continue shopping</Link>
        </div>
      </div>
    </div>
  )
}
