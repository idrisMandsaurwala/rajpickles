export type ProductCategory = 'pickle' | 'dayToDay'

/** A product as the pages use it (images and ingredients already parsed from the database's JSON). */
export interface ProductItem {
  id: string
  name: string
  description: string
  category: ProductCategory
  /** Price for one pack of `weight` */
  price: number
  /** Base pack weight, e.g. "500g" */
  weight: string
  /** Number of base-weight packs in stock */
  stock: number
  isComingSoon: boolean
  images: string[]
  ingredients: string[]
  shelfLife: string
}
