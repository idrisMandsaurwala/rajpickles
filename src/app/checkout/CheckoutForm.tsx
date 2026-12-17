'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { useCart } from '@/contexts/CartContext'
import { formatPrice } from '@/lib/pricing'

interface QuoteLine {
  productId: string
  productName: string
  image: string
  weight: string
  quantity: number
  unitPrice: number
  lineTotal: number
  packagingNote?: string
  problem?: string
}

interface Quote {
  lines: QuoteLine[]
  total: number
  problems: string[]
}

type DeliveryField = 'customerName' | 'phone' | 'addressLine1' | 'addressLine2' | 'city' | 'postcode' | 'deliveryNotes'

interface CheckoutFormProps {
  defaultName: string
  email: string
}

const inputClass =
  'mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500'

export default function CheckoutForm({ defaultName, email }: CheckoutFormProps) {
  const router = useRouter()
  const { cartItems, isLoaded, clearCart } = useCart()

  const [delivery, setDelivery] = useState<Record<DeliveryField, string>>({
    customerName: defaultName,
    phone: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    postcode: '',
    deliveryNotes: '',
  })
  const [quote, setQuote] = useState<Quote | null>(null)
  const [quoteError, setQuoteError] = useState<string | null>(null)
  const [quoteVersion, setQuoteVersion] = useState(0)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [submitProblems, setSubmitProblems] = useState<string[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [placedOrderId, setPlacedOrderId] = useState<string | null>(null)

  const lines = useMemo(
    () =>
      cartItems.map(item => ({
        productId: item.product.id,
        weight: item.selectedWeight,
        quantity: item.quantity,
        packagingNote: item.packagingNote,
      })),
    [cartItems]
  )

  // Ask the server for current prices and stock whenever the cart changes
  useEffect(() => {
    if (!isLoaded || lines.length === 0) {
      setQuote(null)
      return
    }
    let cancelled = false
    setQuoteError(null)
    fetch('/api/checkout/quote', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: lines }),
    })
      .then(async res => {
        const data = await res.json().catch(() => ({}))
        if (!res.ok) throw new Error(data.error || 'Could not load current prices')
        return data as Quote
      })
      .then(data => {
        if (!cancelled) setQuote(data)
      })
      .catch(err => {
        if (!cancelled) setQuoteError(err instanceof Error ? err.message : 'Could not load current prices')
      })
    return () => {
      cancelled = true
    }
  }, [isLoaded, lines, quoteVersion])

  const update = (field: DeliveryField) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setDelivery(current => ({ ...current, [field]: e.target.value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setSubmitError(null)
    setSubmitProblems([])

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: lines, delivery }),
      })
      const data = await res.json().catch(() => ({}))

      if (res.status === 401) {
        router.push('/auth/signin?callbackUrl=/checkout')
        return
      }
      if (!res.ok) {
        setSubmitError(data.error || 'Your order could not be placed')
        setSubmitProblems(Array.isArray(data.problems) ? data.problems : [])
        setQuoteVersion(v => v + 1) // refresh prices and stock
        return
      }

      setPlacedOrderId(data.orderId)
      clearCart()
      router.push(`/orders/${data.orderId}?placed=1`)
    } catch {
      setSubmitError('Something went wrong. Please check your connection and try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (placedOrderId) {
    return <CenteredMessage>Order placed! Taking you to your order…</CenteredMessage>
  }

  if (!isLoaded) {
    return <CenteredMessage>Loading your cart…</CenteredMessage>
  }

  if (cartItems.length === 0) {
    return (
      <CenteredMessage>
        <p className="mb-6">Your cart is empty.</p>
        <Link href="/shop" className="bg-green-600 text-white px-8 py-3 rounded-lg hover:bg-green-700 transition-colors inline-block">
          Continue Shopping
        </Link>
      </CenteredMessage>
    )
  }

  const canPlaceOrder = quote !== null && quote.problems.length === 0 && !isSubmitting

  return (
    <form onSubmit={handleSubmit} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Delivery details and payment */}
        <div className="lg:col-span-2 space-y-6">
          <section className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-1">Delivery details</h2>
            <p className="text-sm text-gray-500 mb-4">Order confirmation goes to {email}.</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block sm:col-span-2 text-sm font-medium text-gray-700">
                Full name
                <input className={inputClass} value={delivery.customerName} onChange={update('customerName')} autoComplete="name" maxLength={80} required />
              </label>
              <label className="block sm:col-span-2 text-sm font-medium text-gray-700">
                Phone number
                <input className={inputClass} value={delivery.phone} onChange={update('phone')} type="tel" autoComplete="tel" maxLength={20} placeholder="+44 7123 456789" required />
                <span className="block mt-1 text-xs font-normal text-gray-500">The courier calls this number if they cannot find you.</span>
              </label>
              <label className="block sm:col-span-2 text-sm font-medium text-gray-700">
                Address line 1
                <input className={inputClass} value={delivery.addressLine1} onChange={update('addressLine1')} autoComplete="address-line1" maxLength={120} required />
              </label>
              <label className="block sm:col-span-2 text-sm font-medium text-gray-700">
                Address line 2 <span className="font-normal text-gray-500">(optional)</span>
                <input className={inputClass} value={delivery.addressLine2} onChange={update('addressLine2')} autoComplete="address-line2" maxLength={120} />
              </label>
              <label className="block text-sm font-medium text-gray-700">
                Town or city
                <input className={inputClass} value={delivery.city} onChange={update('city')} autoComplete="address-level2" maxLength={60} required />
              </label>
              <label className="block text-sm font-medium text-gray-700">
                Postcode
                <input className={inputClass} value={delivery.postcode} onChange={update('postcode')} autoComplete="postal-code" maxLength={12} required />
              </label>
              <label className="block sm:col-span-2 text-sm font-medium text-gray-700">
                Delivery notes <span className="font-normal text-gray-500">(optional)</span>
                <textarea className={inputClass} value={delivery.deliveryNotes} onChange={update('deliveryNotes')} rows={3} maxLength={500} placeholder="e.g. leave with neighbour at no. 12, ring the side door" />
              </label>
            </div>
          </section>

          <section className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Payment</h2>
            <label className="flex items-start gap-3 p-4 border-2 border-green-600 rounded-lg bg-green-50">
              <input type="radio" name="paymentMethod" value="cash_on_delivery" checked readOnly className="mt-1 h-4 w-4 text-green-600" />
              <span>
                <span className="block font-medium text-gray-900">Cash on delivery</span>
                <span className="block text-sm text-gray-600">
                  Pay the courier in cash when your order arrives. Please have the exact amount ready if you can.
                </span>
              </span>
            </label>
          </section>
        </div>

        {/* Order summary */}
        <aside className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 sticky top-4">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Your order</h2>

            {quoteError && (
              <div className="bg-red-50 border border-red-200 text-red-700 rounded-md p-3 text-sm mb-4">
                {quoteError}{' '}
                <button type="button" onClick={() => setQuoteVersion(v => v + 1)} className="underline">Try again</button>
              </div>
            )}

            {!quote && !quoteError && <p className="text-sm text-gray-500">Checking prices and stock…</p>}

            {quote && (
              <>
                <ul className="divide-y divide-gray-100 mb-4">
                  {quote.lines.map(line => (
                    <li key={`${line.productId}-${line.weight}`} className="py-3 flex gap-3">
                      {line.image && (
                        <div className="relative w-12 h-12 flex-shrink-0">
                          <Image src={line.image} alt={line.productName} fill sizes="48px" className="object-cover rounded" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-800">{line.productName}</p>
                        <p className="text-xs text-gray-500">{line.weight} × {line.quantity}</p>
                        {line.packagingNote && <p className="text-xs text-gray-500">Packaging: {line.packagingNote}</p>}
                        {line.problem && <p className="text-xs text-red-600 mt-1">{line.problem}</p>}
                      </div>
                      <p className="text-sm font-medium text-gray-800">{line.problem ? '—' : formatPrice(line.lineTotal)}</p>
                    </li>
                  ))}
                </ul>

                <div className="space-y-2 text-sm border-t border-gray-200 pt-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Delivery</span>
                    <span className="font-medium text-green-600">Free</span>
                  </div>
                  <div className="flex justify-between text-lg">
                    <span className="font-semibold text-gray-800">Total to pay on delivery</span>
                    <span className="font-bold text-green-600">{formatPrice(quote.total)}</span>
                  </div>
                </div>

                {quote.problems.length > 0 && (
                  <div className="mt-4 bg-yellow-50 border border-yellow-200 text-yellow-800 rounded-md p-3 text-sm">
                    Some items cannot be ordered right now.{' '}
                    <Link href="/cart" className="underline font-medium">Update your cart</Link> to continue.
                  </div>
                )}
              </>
            )}

            {submitError && (
              <div className="mt-4 bg-red-50 border border-red-200 text-red-700 rounded-md p-3 text-sm">
                <p>{submitError}</p>
                {submitProblems.length > 0 && (
                  <ul className="list-disc ml-5 mt-1">
                    {submitProblems.map(problem => <li key={problem}>{problem}</li>)}
                  </ul>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={!canPlaceOrder}
              className="mt-6 w-full bg-green-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isSubmitting ? 'Placing order…' : 'Place order'}
            </button>
            {quote && quote.problems.length === 0 && (
              <p className="mt-3 text-xs text-gray-500 text-center">
                By placing this order you agree to pay {formatPrice(quote.total)} in cash on delivery.
              </p>
            )}
            <Link href="/cart" className="mt-3 block text-center text-sm text-gray-600 hover:text-gray-800">
              Back to cart
            </Link>
          </div>
        </aside>
      </div>
    </form>
  )
}

function CenteredMessage({ children }: { children: React.ReactNode }) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center text-gray-700">
      {children}
    </div>
  )
}
