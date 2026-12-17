import type { Metadata } from 'next'
import { Suspense } from 'react'

export const metadata: Metadata = {
  title: 'Shop RajPickles | Authentic Pickles & Day-to-Day Items',
  description: 'Discover authentic Indian flavors from our premium collection of pickles and day-to-day items.',
}

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  // The shop page reads the URL query (?category=...), which Next.js requires to sit inside a Suspense boundary
  return (
    <Suspense fallback={<div className="max-w-7xl mx-auto px-4 py-16 text-center text-gray-500">Loading products...</div>}>
      {children}
    </Suspense>
  )
}
