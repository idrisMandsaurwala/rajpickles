import { notFound } from 'next/navigation'
import { getProductById } from '@/lib/products'
import ProductDetail from './ProductDetail'

// Rendered on each request so price and stock are always current
export const dynamic = 'force-dynamic'

export default async function ProductPage({ params }: { params: Promise<{ productId: string }> }) {
  const { productId } = await params
  const product = await getProductById(productId)
  if (!product) notFound()
  return <ProductDetail product={product} />
}
