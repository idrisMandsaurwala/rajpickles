// Order statuses and display helpers. Safe to use in the browser (no database access).

export const ORDER_STATUSES = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'] as const
export type OrderStatus = (typeof ORDER_STATUSES)[number]

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Placed',
  confirmed: 'Confirmed',
  shipped: 'On its way',
  delivered: 'Delivered and paid',
  cancelled: 'Cancelled',
}

export function isOrderStatus(value: unknown): value is OrderStatus {
  return typeof value === 'string' && (ORDER_STATUSES as readonly string[]).includes(value)
}

export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  cash_on_delivery: 'Cash on delivery',
}

/** Short, readable order reference for customers, e.g. "K3J9X2QA". */
export function orderReference(orderId: string): string {
  return orderId.slice(-8).toUpperCase()
}

const dateFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short' })

export function formatOrderDate(date: Date): string {
  return dateFormat.format(date)
}
