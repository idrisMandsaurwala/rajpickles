import { getProducts } from '@/lib/products'
import ShopClient from './ShopClient'

// Rendered on each request so stock levels are always current
export const dynamic = 'force-dynamic'

export default async function ShopPage() {
  const products = await getProducts()
  return <ShopClient products={products} />
}
