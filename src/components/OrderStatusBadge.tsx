import { ORDER_STATUS_LABELS, isOrderStatus, type OrderStatus } from '@/lib/order-status'

const STYLES: Record<OrderStatus, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-blue-100 text-blue-800',
  shipped: 'bg-indigo-100 text-indigo-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-gray-200 text-gray-700',
}

export default function OrderStatusBadge({ status }: { status: string }) {
  const known: OrderStatus = isOrderStatus(status) ? status : 'pending'
  return (
    <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${STYLES[known]}`}>
      {ORDER_STATUS_LABELS[known]}
    </span>
  )
}
