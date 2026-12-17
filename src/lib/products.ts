// Reads products from the database for server components and API routes.
import { cache } from 'react'
import type { Product } from '@prisma/client'
import prisma from '@/lib/prisma'
import type { ProductItem } from '@/types/product'

const PLACEHOLDER_IMAGE = '/api/placeholder/400/400'

function parseStringArray(json: string): string[] {
  try {
    const value: unknown = JSON.parse(json)
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []
  } catch {
    return []
  }
}

export function toProductItem(product: Product): ProductItem {
  const images = parseStringArray(product.images)
  return {
    id: product.id,
    name: product.name,
    description: product.description,
    category: product.category === 'dayToDay' ? 'dayToDay' : 'pickle',
    price: product.price,
    weight: product.weight,
    stock: product.stock,
    isComingSoon: product.isComingSoon,
    images: images.length > 0 ? images : [PLACEHOLDER_IMAGE],
    ingredients: parseStringArray(product.ingredients),
    shelfLife: product.shelfLife,
  }
}

// cache() shares one database query between a page and its metadata within a single request
export const getProducts = cache(async (): Promise<ProductItem[]> => {
  const products = await prisma.product.findMany({ orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }] })
  return products.map(toProductItem)
})

export const getProductById = cache(async (id: string): Promise<ProductItem | null> => {
  const product = await prisma.product.findUnique({ where: { id } })
  return product ? toProductItem(product) : null
})
