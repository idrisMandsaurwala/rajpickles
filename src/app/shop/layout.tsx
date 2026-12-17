import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Shop RajPickles | Authentic Pickles & Day-to-Day Items',
  description: 'Discover authentic Indian flavors from our premium collection of pickles and day-to-day items.',
}

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
