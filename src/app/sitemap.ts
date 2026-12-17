import type { MetadataRoute } from 'next'
import { getProducts } from '@/lib/products'

// Built on each request from the database, so new products appear straight away
export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'

  const staticRoutes = ['', '/shop', '/about', '/contact', '/help', '/wishlist', '/cart']

  const products = await getProducts()
  const productRoutes = products.map(p => `/product/${p.id}`)

  const allRoutes = [
    ...staticRoutes.map((route) => ({
      url: `${baseUrl}${route || '/'}`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: route === '' ? 1 : 0.7,
    })),
    ...productRoutes.map((route) => ({
      url: `${baseUrl}${route}`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    })),
  ]

  return allRoutes
}
