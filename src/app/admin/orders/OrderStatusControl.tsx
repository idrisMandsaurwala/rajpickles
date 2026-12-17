'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ORDER_STATUSES, ORDER_STATUS_LABELS, type OrderStatus } from '@/lib/order-status'

export default function OrderStatusControl({ orderId, status }: { orderId: string; status: OrderStatus }) {
  const router = useRouter()
  const [nextStatus, setNextStatus] = useState<OrderStatus>(status)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (status === 'cancelled') {
    return <p className="text-sm text-gray-500">Cancelled orders cannot be changed.</p>
  }

  // A delivered order has been paid for, so it can no longer be cancelled
  const options = ORDER_STATUSES.filter(option => !(status === 'delivered' && option === 'cancelled'))

  const save = async () => {
    if (nextStatus === status) return
    if (nextStatus === 'cancelled' && !window.confirm('Cancel this order? Its items will be put back into stock. This cannot be undone.')) {
      return
    }

    setIsSaving(true)
    setError(null)
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Could not update the order')
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update the order')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div>
      <div className="flex items-center gap-2">
        <label className="sr-only" htmlFor={`status-${orderId}`}>Order status</label>
        <select
          id={`status-${orderId}`}
          value={nextStatus}
          onChange={e => setNextStatus(e.target.value as OrderStatus)}
          className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
        >
          {options.map(option => (
            <option key={option} value={option}>{ORDER_STATUS_LABELS[option]}</option>
          ))}
        </select>
        <button
          type="button"
          onClick={save}
          disabled={isSaving || nextStatus === status}
          className="px-4 py-2 rounded-md text-sm font-medium bg-green-600 text-white hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSaving ? 'Saving…' : 'Update'}
        </button>
      </div>
      {error && <p className="text-sm text-red-600 mt-1">{error}</p>}
    </div>
  )
}
