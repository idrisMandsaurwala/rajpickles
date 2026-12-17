'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useSearchParams } from 'next/navigation'
import type { ProductItem } from '@/types/product'
import { formatPrice, isPurchasable } from '@/lib/pricing'
import { useCart } from '@/contexts/CartContext'
import { useWishlist } from '@/contexts/WishlistContext'
// SEO metadata moved to server component: src/app/shop/layout.tsx
import en from '@/locales/en.json'
import PriceFilter from '@/components/price-filter'
import Pagination from '@/components/pagination'
import NotifyForm from '@/components/notify-form'

// Products are loaded from the database by page.tsx; filtering, sorting and paging happen here
export default function ShopClient({ products: productCatalog }: { products: ProductItem[] }) {
  const getProductsByCategory = useCallback(
    (category: 'all' | 'pickle' | 'dayToDay') =>
      category === 'all' ? productCatalog : productCatalog.filter(p => p.category === category),
    [productCatalog]
  )
  const searchParams = useSearchParams()
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'pickle' | 'dayToDay'>('all')
  const [displayedProducts, setDisplayedProducts] = useState<ProductItem[]>(productCatalog)
  const { addToCart } = useCart()
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist()
  const [addingProductId, setAddingProductId] = useState<string | null>(null)
  const [togglingWishlistId, setTogglingWishlistId] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<'relevance' | 'price-asc' | 'price-desc' | 'name-asc' | 'name-desc'>('relevance')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [page, setPage] = useState(1)
  const pageSize = 12
  const [openNotifyId, setOpenNotifyId] = useState<string | null>(null)

  useEffect(() => {
    const categoryParam = searchParams.get('category') as 'pickle' | 'dayToDay' | null
    const currentCategory = categoryParam || 'all'
    setSelectedCategory(currentCategory)

    // Start with category filter
    let products = getProductsByCategory(currentCategory)

    // Apply simple search by name and description
    const q = query.trim().toLowerCase()
    if (q.length > 0) {
      products = products.filter(p => 
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      )
    }

    // Apply price filter
    const min = parseFloat(minPrice)
    const max = parseFloat(maxPrice)
    if (!Number.isNaN(min)) {
      products = products.filter(p => p.price >= min)
    }
    if (!Number.isNaN(max)) {
      products = products.filter(p => p.price <= max)
    }

    // Apply sorting
    products = [...products]
    switch (sort) {
      case 'price-asc':
        products.sort((a, b) => a.price - b.price)
        break
      case 'price-desc':
        products.sort((a, b) => b.price - a.price)
        break
      case 'name-asc':
        products.sort((a, b) => a.name.localeCompare(b.name))
        break
      case 'name-desc':
        products.sort((a, b) => b.name.localeCompare(a.name))
        break
      case 'relevance':
      default:
        // keep original ordering
        break
    }

    setDisplayedProducts(products)
    setPage(1) // reset to first page on filter/sort/search/category changes
  }, [searchParams, query, sort, minPrice, maxPrice, getProductsByCategory])

  const handleCategoryChange = (category: 'all' | 'pickle' | 'dayToDay') => {
    setSelectedCategory(category)
    const filteredProducts = getProductsByCategory(category)
    setDisplayedProducts(filteredProducts)
  }

  const handleAddToCart = async (product: ProductItem) => {
    setAddingProductId(product.id)
    try {
      const defaultWeight = product.weight || '500g'
      addToCart(product, 1, defaultWeight)
    } finally {
      setTimeout(() => setAddingProductId(null), 600)
    }
  }

  const handleWishlistToggle = async (product: ProductItem) => {
    setTogglingWishlistId(product.id)
    try {
      if (isInWishlist(product.id)) {
        removeFromWishlist(product.id)
      } else {
        addToWishlist(product)
      }
    } finally {
      setTimeout(() => setTogglingWishlistId(null), 300)
    }
  }

  return (
    <div className="bg-white min-h-screen">
      {/* Header */}
      <div className="bg-green-600 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold text-center">Shop RajPickles</h1>
          <p className="text-xl text-center mt-4">Discover authentic flavors from our premium collection</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Category Filter + Search/Sort */}
        <div className="mb-8 space-y-4">
          <div className="flex flex-wrap justify-center gap-4">
            <button
              onClick={() => handleCategoryChange('all')}
              className={`px-6 py-3 rounded-lg font-medium transition-colors ${
                selectedCategory === 'all'
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              All Products ({productCatalog.length})
            </button>
            <button
              onClick={() => handleCategoryChange('pickle')}
              className={`px-6 py-3 rounded-lg font-medium transition-colors ${
                selectedCategory === 'pickle'
                  ? 'bg-orange-500 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Pickles ({productCatalog.filter(product => product.category === 'pickle').length})
            </button>
            <button
              onClick={() => handleCategoryChange('dayToDay')}
              className={`px-6 py-3 rounded-lg font-medium transition-colors ${
                selectedCategory === 'dayToDay'
                  ? 'bg-yellow-500 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Day to Day Items ({productCatalog.filter(product => product.category === 'dayToDay').length})
            </button>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={en.shop.searchPlaceholder}
              className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as typeof sort)}
              className="w-full sm:w-64 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="relevance">{en.shop.sortRelevance}</option>
              <option value="price-asc">{en.shop.sortPriceAsc}</option>
              <option value="price-desc">{en.shop.sortPriceDesc}</option>
              <option value="name-asc">{en.shop.sortNameAsc}</option>
              <option value="name-desc">{en.shop.sortNameDesc}</option>
            </select>
          </div>
          <PriceFilter 
            minPrice={minPrice} 
            maxPrice={maxPrice}
            onChangeMin={setMinPrice}
            onChangeMax={setMaxPrice}
          />
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {displayedProducts.slice((page - 1) * pageSize, (page - 1) * pageSize + pageSize).map((product) => (
            <div key={product.id} className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow overflow-hidden">
              {/* Product Image */}
              <div className="relative h-48">
                <Image
                  src={product.images[0]}
                  alt={product.name}
                  fill
                  className="object-cover"
                  sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                />
                {!isPurchasable(product) && (
                  <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                    <span className="text-white font-semibold text-lg">
                      {product.isComingSoon ? 'Coming Soon' : 'Out of Stock'}
                    </span>
                  </div>
                )}
                {product.category === 'pickle' && (
                  <div className="absolute top-2 left-2 bg-orange-500 text-white px-2 py-1 rounded text-xs font-semibold">
                    Pickle
                  </div>
                )}
                {product.category === 'dayToDay' && (
                  <div className="absolute top-2 left-2 bg-yellow-500 text-white px-2 py-1 rounded text-xs font-semibold">
                    Daily Item
                  </div>
                )}
              </div>

              {/* Product Info */}
              <div className="p-4">
                <h3 className="text-lg font-semibold text-gray-800 mb-2">{product.name}</h3>
                <p className="text-gray-600 text-sm mb-3 line-clamp-2">{product.description}</p>
                
                <div className="flex items-center justify-between mb-4">
                  <span className="text-2xl font-bold text-green-600">{formatPrice(product.price)}</span>
                  <div className="text-right">
                    <div className="text-sm text-gray-500">
                      {product.isComingSoon ? 'Coming Soon' : 
                       product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                    </div>
                    <div className="text-xs text-gray-400">{product.weight}</div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="space-y-2">
                  <Link
                    href={`/product/${product.id}`}
                    className="w-full bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-colors text-center block"
                  >
                    {en.shop.viewDetails}
                  </Link>
                  
                  {isPurchasable(product) ? (
                    <div className="flex gap-2">
                      <button 
                        onClick={() => handleAddToCart(product)}
                        disabled={addingProductId === product.id}
                        className="flex-1 bg-orange-500 text-white py-2 px-4 rounded-lg hover:bg-orange-600 transition-colors disabled:opacity-50"
                      >
                        {addingProductId === product.id ? 'Adding...' : en.shop.addToCart}
                      </button>
                      <button 
                        onClick={() => handleWishlistToggle(product)}
                        disabled={togglingWishlistId === product.id}
                        aria-pressed={isInWishlist(product.id)}
                        className={`py-2 px-4 rounded-lg transition-colors ${
                          isInWishlist(product.id) 
                            ? 'bg-pink-100 text-pink-600 hover:bg-pink-200' 
                            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                        } disabled:opacity-50`}
                        title={isInWishlist(product.id) ? 'Remove from wishlist' : 'Add to wishlist'}
                      >
                        {isInWishlist(product.id) ? '♥' : '♡'}
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <button 
                        disabled 
                        className="w-full bg-gray-300 text-gray-500 py-2 px-4 rounded-lg cursor-not-allowed"
                      >
                        {product.isComingSoon ? en.shop.comingSoon : en.shop.outOfStock}
                      </button>
                      <button
                        onClick={() => setOpenNotifyId(openNotifyId === product.id ? null : product.id)}
                        className="w-full bg-pink-100 text-pink-600 py-2 px-4 rounded-lg hover:bg-pink-200 transition-colors"
                      >
                        {openNotifyId === product.id ? en.notify.close : en.notify.button}
                      </button>
                      {openNotifyId === product.id && (
                        <NotifyForm productId={product.id} onClose={() => setOpenNotifyId(null)} />
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Pagination */}
        <Pagination
          page={page}
          pageSize={pageSize}
          total={displayedProducts.length}
          onPageChange={setPage}
        />

        {/* Empty State */}
        {displayedProducts.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🛒</div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">No products found</h3>
            <p className="text-gray-600">Try selecting a different category</p>
          </div>
        )}
      </div>
    </div>
  )
}
