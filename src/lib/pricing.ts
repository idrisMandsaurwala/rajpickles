// Price and stock rules shared by the browser (cart, product page) and the server (checkout),
// so the prices a customer sees are calculated exactly the way the order is charged.
// Calculations use whole cents and grams, which avoids decimal rounding errors.
import type { ProductItem } from '@/types/product'

// To change currency, update both: the symbol shown on pages and its ISO code (used in search-engine product data)
export const CURRENCY_SYMBOL = '$'
export const CURRENCY_CODE = 'USD'

export function formatPrice(amount: number): string {
  return `${CURRENCY_SYMBOL}${amount.toFixed(2)}`
}

/** Rounds to whole cents. */
export function roundMoney(amount: number): number {
  return Math.round(amount * 100) / 100
}

/** Weights a customer can pick on the product page, in addition to the product's own base weight. */
export const WEIGHT_OPTIONS = ['500g', '1kg', '2kg', '3kg', '5kg', '10kg'] as const

/** Converts "500g", "1kg" or "1.5 kg" to grams. Returns NaN if the text is not a weight. */
export function parseWeightGrams(weight: string): number {
  const match = /^\s*(\d+(?:\.\d+)?)\s*(kg|g)\s*$/i.exec(weight)
  if (!match) return NaN
  const value = parseFloat(match[1])
  return Math.round(match[2].toLowerCase() === 'kg' ? value * 1000 : value)
}

/** Weights that can be ordered for a product, lightest first: its base weight plus the standard options. */
export function allowedWeightsFor(product: Pick<ProductItem, 'weight'>): string[] {
  return Array.from(new Set([product.weight, ...WEIGHT_OPTIONS]))
    .filter(weight => parseWeightGrams(weight) > 0)
    .sort((a, b) => parseWeightGrams(a) - parseWeightGrams(b))
}

/** Price in cents of one item of the chosen weight, or NaN for an unknown weight. */
function unitPriceCents(product: Pick<ProductItem, 'price' | 'weight'>, selectedWeight: string): number {
  const baseGrams = parseWeightGrams(product.weight)
  const selectedGrams = parseWeightGrams(selectedWeight)
  if (!(baseGrams > 0) || !(selectedGrams > 0)) return NaN
  const baseCents = Math.round(product.price * 100)
  return Math.round((baseCents * selectedGrams) / baseGrams)
}

/** Price of one item of the chosen weight. The product's price is for its base weight. */
export function unitPriceFor(product: Pick<ProductItem, 'price' | 'weight'>, selectedWeight: string): number {
  return unitPriceCents(product, selectedWeight) / 100
}

/** Price of `quantity` items of the chosen weight. */
export function lineTotalFor(product: Pick<ProductItem, 'price' | 'weight'>, selectedWeight: string, quantity: number): number {
  return (unitPriceCents(product, selectedWeight) * quantity) / 100
}

/**
 * Base-weight packs taken from stock for one item of the chosen weight.
 * Rounded up, so stock can never be oversold (1kg of a 400g product takes 3 packs).
 */
export function packsPerItem(product: Pick<ProductItem, 'weight'>, selectedWeight: string): number {
  const baseGrams = parseWeightGrams(product.weight)
  const selectedGrams = parseWeightGrams(selectedWeight)
  if (!(baseGrams > 0) || !(selectedGrams > 0)) return NaN
  return Math.ceil(selectedGrams / baseGrams)
}

export function isPurchasable(product: Pick<ProductItem, 'stock' | 'isComingSoon'>): boolean {
  return product.stock > 0 && !product.isComingSoon
}
