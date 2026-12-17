import type { Metadata } from 'next'
import { productCatalog } from '@/data/productData'

export async function generateMetadata(
  { params }: { params: Promise<{ productId: string }> }
): Promise<Metadata> {
  const { productId } = await params
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
  const product = productCatalog.find(p => p.id === productId)

  if (!product) {
    const title = 'Product Not Found | RajPickles'
    const description = 'The product you are looking for does not exist.'
    return {
      title,
      description,
      openGraph: {
        title,
        description,
        url: `${baseUrl}/product/${productId}`,
        type: 'website',
      },
      twitter: {
        card: 'summary',
        title,
        description,
      },
    }
  }

  const img = product.images?.[0] || '/api/placeholder/1200/630'
  const absImage = img.startsWith('http') ? img : `${baseUrl}${img.startsWith('/') ? '' : '/'}${img}`

  const title = `${product.name} | RajPickles`
  const description = product.description

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `${baseUrl}/product/${product.id}`,
      type: 'website',
      images: [{ url: absImage, width: 1200, height: 630, alt: product.name }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [absImage],
    },
  }
}

export default function ProductLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
