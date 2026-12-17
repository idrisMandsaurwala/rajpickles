import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/session'
import CheckoutForm from './CheckoutForm'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Checkout | RajPickles',
  robots: { index: false },
}

export default async function CheckoutPage() {
  const user = await getCurrentUser()
  if (!user) redirect('/auth/signin?callbackUrl=/checkout')

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-green-600 text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold">Checkout</h1>
          <p className="text-green-100 mt-2">Pay in cash when your order arrives</p>
        </div>
      </div>
      <CheckoutForm defaultName={user.name ?? ''} email={user.email ?? ''} />
    </div>
  )
}
