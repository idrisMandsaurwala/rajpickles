'use client'

import { useState, useMemo, useCallback } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useWishlist } from '@/contexts/WishlistContext'
import { useCart } from '@/contexts/CartContext'

export default function WishlistPage() {
  const { 
    wishlistItems, 
    removeFromWishlist, 
    clearWishlist, 
    getTotalItems 
  } = useWishlist()
  
  const { addToCart, isInCart } = useCart()
  const [isMovingToCart, setIsMovingToCart] = useState<string | null>(null)

  const totalItems = useMemo(() => getTotalItems(), [wishlistItems])

  const handleMoveToCart = useCallback(async (productId: string) => {
    const wishlistItem = wishlistItems.find(item => item.product.id === productId)
    if (!wishlistItem) return

    setIsMovingToCart(productId)
    
    try {
      // Add to cart with default quantity and weight
      addToCart(wishlistItem.product, 1, '500g')
      
      // Remove from wishlist
      removeFromWishlist(productId)
      
      // Show success feedback
      setTimeout(() => setIsMovingToCart(null), 1000)
    } catch (error) {
      console.error('Error moving item to cart:', error)
      setIsMovingToCart(null)
    }
  }, [wishlistItems, addToCart, removeFromWishlist])

  const formatDate = (date: Date): string => {
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const formatPrice = (price: number): string => {
    return `$${price.toFixed(2)}`
  }

  if (wishlistItems.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <div className="bg-green-600 text-white py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h1 className="text-3xl font-bold">My Wishlist</h1>
          </div>
        </div>

        {/* Empty Wishlist */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <div className="text-6xl mb-6">💝</div>
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Your wishlist is empty</h2>
            <p className="text-gray-600 mb-8">
              Save items you love for later! Browse our products and click the heart icon 
              to add them to your wishlist.
            </p>
            <Link 
              href="/shop"
              className="bg-green-600 text-white px-8 py-3 rounded-lg hover:bg-green-700 transition-colors inline-block"
            >
              Start Shopping
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-green-600 text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold">My Wishlist</h1>
          <p className="text-green-100 mt-2">
            {totalItems} {totalItems === 1 ? 'item' : 'items'} saved for later
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Actions Bar */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold text-gray-800">Saved Items</h2>
          <button
            onClick={clearWishlist}
            className="text-red-600 hover:text-red-800 text-sm font-medium"
          >
            Clear All
          </button>
        </div>

        {/* Wishlist Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {wishlistItems.map((wishlistItem) => (
            <div key={wishlistItem.id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
              {/* Product Image */}
              <div className="relative">
                <Link href={`/product/${wishlistItem.product.id}`} className="block relative h-48">
                  <Image
                    src={wishlistItem.product.images[0]}
                    alt={wishlistItem.product.name}
                    fill
                    className="object-cover cursor-pointer hover:opacity-95 transition-opacity"
                    sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  />
                </Link>
                <button
                  onClick={() => removeFromWishlist(wishlistItem.product.id)}
                  className="absolute top-2 right-2 bg-white rounded-full p-2 shadow-sm hover:shadow-md transition-shadow"
                  title="Remove from wishlist"
                >
                  <svg className="w-5 h-5 text-red-500" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                  </svg>
                </button>
              </div>

              {/* Product Info */}
              <div className="p-4">
                <Link href={`/product/${wishlistItem.product.id}`}>
                  <h3 className="font-semibold text-gray-800 mb-2 hover:text-green-600 transition-colors cursor-pointer">
                    {wishlistItem.product.name}
                  </h3>
                </Link>
                
                <div className="flex items-center justify-between mb-3">
                  <span className="text-lg font-bold text-green-600">
                    {formatPrice(wishlistItem.product.price)}
                  </span>
                  <span className="text-xs text-gray-500">
                    Added {formatDate(wishlistItem.addedAt)}
                  </span>
                </div>

                {/* Stock Status */}
                <div className="mb-3">
                  {wishlistItem.product.isComingSoon ? (
                    <span className="inline-block bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded-full">
                      Coming Soon
                    </span>
                  ) : wishlistItem.product.stock > 0 ? (
                    <span className="inline-block bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">
                      In Stock
                    </span>
                  ) : (
                    <span className="inline-block bg-red-100 text-red-800 text-xs px-2 py-1 rounded-full">
                      Out of Stock
                    </span>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="space-y-2">
                  {wishlistItem.product.stock > 0 && !wishlistItem.product.isComingSoon ? (
                    <>
                      <button
                        onClick={() => handleMoveToCart(wishlistItem.product.id)}
                        disabled={isMovingToCart === wishlistItem.product.id}
                        className="w-full bg-green-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm"
                      >
                        {isMovingToCart === wishlistItem.product.id ? 'Adding...' : 'Add to Cart'}
                      </button>
                      {isInCart(wishlistItem.product.id) && (
                        <div className="text-center">
                          <Link href="/cart" className="text-green-600 hover:text-green-700 font-medium text-xs">
                            View in Cart →
                          </Link>
                        </div>
                      )}
                    </>
                  ) : (
                    <button 
                      disabled 
                      className="w-full bg-gray-300 text-gray-500 py-2 px-4 rounded-lg font-medium cursor-not-allowed text-sm"
                    >
                      {wishlistItem.product.isComingSoon ? 'Coming Soon' : 'Out of Stock'}
                    </button>
                  )}
                  
                  <Link
                    href={`/product/${wishlistItem.product.id}`}
                    className="w-full bg-gray-100 text-gray-700 py-2 px-4 rounded-lg font-medium hover:bg-gray-200 transition-colors text-center block text-sm"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Continue Shopping */}
        <div className="mt-12 text-center">
          <Link
            href="/shop"
            className="bg-green-600 text-white px-8 py-3 rounded-lg hover:bg-green-700 transition-colors inline-block"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  )
}
