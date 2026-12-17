'use client'

import { useState, useMemo } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { getProductById, type ProductItem } from '@/data/productData'
import { useCart } from '@/contexts/CartContext'
import { useWishlist } from '@/contexts/WishlistContext'
import NotifyForm from '@/components/notify-form'

interface QuantityOption {
  value: number
  label: string
  unit: 'kg' | 'g'
}

const quantityOptions: QuantityOption[] = [
  { value: 0.5, label: '500g', unit: 'g' },
  { value: 1, label: '1kg', unit: 'kg' },
  { value: 2, label: '2kg', unit: 'kg' },
  { value: 3, label: '3kg', unit: 'kg' },
  { value: 5, label: '5kg', unit: 'kg' },
  { value: 10, label: '10kg', unit: 'kg' }
]

export default function ProductDetailPage() {
  const params = useParams()
  const router = useRouter()
  const productId = params.productId as string
  const product: ProductItem | undefined = getProductById(productId)
  const { addToCart, isInCart } = useCart()
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist()

  const [selectedImageIndex, setSelectedImageIndex] = useState(0)
  const [selectedQuantity, setSelectedQuantity] = useState<QuantityOption>(quantityOptions[0])
  const [packagingNote, setPackagingNote] = useState('')
  const [isAddingToCart, setIsAddingToCart] = useState(false)
  const [showSuccessMessage, setShowSuccessMessage] = useState(false)
  const [isAddingToWishlist, setIsAddingToWishlist] = useState(false)
  const [showWishlistMessage, setShowWishlistMessage] = useState('')

  // Hooks must run on every render, so these are computed before the "not found" early return
  const totalPriceDisplay = useMemo(() => {
    if (!product) return ''
    const baseWeight = parseFloat(product.weight.replace(/[^\d.]/g, '')) / 1000 // Convert to kg
    const multiplier = selectedQuantity.value / baseWeight
    return (product.price * multiplier).toFixed(2)
  }, [product, selectedQuantity])

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'

  const productJsonLd = useMemo(() => product && ({
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    image: product.images,
    sku: product.id,
    brand: { '@type': 'Brand', name: 'RajPickles' },
    offers: {
      '@type': 'Offer',
      priceCurrency: 'USD',
      price: product.price.toFixed(2),
      availability: (product.stock > 0 && !product.isComingSoon)
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
      url: `${siteUrl}/product/${product.id}`,
    },
  }), [product, siteUrl])

  if (!product) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">Product Not Found</h1>
          <p className="text-gray-600 mb-6">The product you&apos;re looking for doesn&apos;t exist.</p>
          <Link 
            href="/shop" 
            className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors"
          >
            Back to Shop
          </Link>
        </div>
      </div>
    )
  }

  const handleAddToCart = async () => {
    if (!product) return
    
    setIsAddingToCart(true)
    
    try {
      addToCart(product, 1, selectedQuantity.label, packagingNote.trim() || undefined)
      
      setShowSuccessMessage(true)
      setTimeout(() => setShowSuccessMessage(false), 3000)
      
      // Reset packaging note after adding to cart
      setPackagingNote('')
    } catch (error) {
      console.error('Error adding to cart:', error)
    } finally {
      setIsAddingToCart(false)
    }
  }

  const handleBuyNow = async () => {
    await handleAddToCart()
    router.push('/cart')
  }

  const handleWishlistToggle = async () => {
    if (!product) return
    
    setIsAddingToWishlist(true)
    
    try {
      if (isInWishlist(product.id)) {
        removeFromWishlist(product.id)
        setShowWishlistMessage('Removed from wishlist')
      } else {
        addToWishlist(product)
        setShowWishlistMessage('Added to wishlist!')
      }
      
      setTimeout(() => setShowWishlistMessage(''), 3000)
    } catch (error) {
      console.error('Error updating wishlist:', error)
    } finally {
      setIsAddingToWishlist(false)
    }
  }

  return (
    <div className="min-h-screen bg-white">
      {/* JSON-LD for Product SEO */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      {/* Breadcrumb */}
      <div className="bg-gray-50 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex text-sm text-gray-600">
            <Link href="/" className="hover:text-green-600">Home</Link>
            <span className="mx-2">/</span>
            <Link href="/shop" className="hover:text-green-600">Shop</Link>
            <span className="mx-2">/</span>
            <Link 
              href={`/shop?category=${product.category}`} 
              className="hover:text-green-600 capitalize"
            >
              {product.category === 'dayToDay' ? 'Day to Day Items' : 'Pickles'}
            </Link>
            <span className="mx-2">/</span>
            <span className="text-gray-800">{product.name}</span>
          </nav>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Product Images */}
          <div className="space-y-4">
            {/* Main Image */}
            <div className="relative aspect-square bg-gray-100 rounded-lg overflow-hidden">
              <Image
                src={product.images[selectedImageIndex]}
                alt={product.name}
                fill
                className="object-cover"
                sizes="(min-width: 1024px) 600px, 100vw"
                priority
              />
              {(product.stock === 0 || product.isComingSoon) && (
                <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                  <span className="text-white font-bold text-2xl">
                    {product.isComingSoon ? 'Coming Soon' : 'Out of Stock'}
                  </span>
                </div>
              )}
            </div>

            {/* Thumbnail Images */}
            {product.images.length > 1 && (
              <div className="flex gap-2">
                {product.images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImageIndex(index)}
                    className={`w-20 h-20 rounded-lg overflow-hidden border-2 transition-colors ${
                      selectedImageIndex === index 
                        ? 'border-green-600' 
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <Image
                      src={image}
                      alt={`${product.name} view ${index + 1}`}
                      width={80}
                      height={80}
                      className="object-cover w-full h-full"
                      sizes="80px"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Information */}
          <div className="space-y-6">
            {/* Header */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  product.category === 'pickle' 
                    ? 'bg-orange-100 text-orange-800' 
                    : 'bg-yellow-100 text-yellow-800'
                }`}>
                  {product.category === 'dayToDay' ? 'Day to Day Item' : 'Pickle'}
                </span>
                {product.isComingSoon && (
                  <span className="px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                    Coming Soon
                  </span>
                )}
              </div>
              <h1 className="text-3xl font-bold text-gray-900">{product.name}</h1>
              <p className="text-lg text-gray-600 mt-2">{product.description}</p>
            </div>

            {/* Price and Stock */}
            <div className="border-t border-b border-gray-200 py-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-3xl font-bold text-green-600">${totalPriceDisplay}</span>
                  <span className="text-lg text-gray-500 ml-2">for {selectedQuantity.label}</span>
                </div>
                <div className="text-right">
                  <div className="text-sm text-gray-500">
                    {product.isComingSoon ? 'Coming Soon' : 
                     product.stock > 0 ? `${product.stock} units available` : 'Out of stock'}
                  </div>
                  <div className="text-xs text-gray-400">Base: {product.weight} - ${product.price}</div>
                </div>
              </div>
            </div>

            {/* Quantity Selection */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Quantity
                </label>
                <select
                  value={selectedQuantity.value}
                  onChange={(e) => {
                    const option = quantityOptions.find(opt => opt.value === parseFloat(e.target.value))
                    if (option) setSelectedQuantity(option)
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                >
                  {quantityOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Packaging Note */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Packaging Preference (Optional)
                </label>
                <textarea
                  value={packagingNote}
                  onChange={(e) => setPackagingNote(e.target.value)}
                  placeholder="e.g., 10 packets of 500g each for 5kg total"
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Specify how you&apos;d like your order packaged (e.g., number of containers, portion sizes)
                </p>
              </div>
            </div>

            {/* Success Messages */}
            {showSuccessMessage && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
                <div className="flex items-center">
                  <svg className="w-5 h-5 text-green-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="text-green-800 font-medium">Added to cart successfully!</span>
                </div>
              </div>
            )}
            
            {showWishlistMessage && (
              <div className="bg-pink-50 border border-pink-200 rounded-lg p-4 mb-4">
                <div className="flex items-center">
                  <svg className="w-5 h-5 text-pink-600 mr-2" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                  </svg>
                  <span className="text-pink-800 font-medium">{showWishlistMessage}</span>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="space-y-3">
              {product.stock > 0 && !product.isComingSoon ? (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={handleAddToCart}
                      disabled={isAddingToCart}
                      className="bg-green-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      {isAddingToCart ? 'Adding...' : 'Add to Cart'}
                    </button>
                    <button
                      onClick={handleBuyNow}
                      disabled={isAddingToCart}
                      className="bg-orange-500 text-white py-3 px-6 rounded-lg font-medium hover:bg-orange-600 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      Buy Now
                    </button>
                  </div>
                  <button 
                    onClick={handleWishlistToggle}
                    disabled={isAddingToWishlist}
                    className={`w-full py-3 px-6 rounded-lg font-medium transition-colors ${
                      isInWishlist(product.id) 
                        ? 'bg-pink-100 text-pink-700 hover:bg-pink-200' 
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    {isAddingToWishlist ? 'Updating...' : (
                      isInWishlist(product.id) ? (
                        <span className="flex items-center justify-center">
                          <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                          </svg>
                          Remove from Wishlist
                        </span>
                      ) : (
                        <span className="flex items-center justify-center">
                          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                          </svg>
                          Add to Wishlist
                        </span>
                      )
                    )}
                  </button>
                  <div className="flex justify-center space-x-4 text-sm">
                    {isInCart(product.id) && (
                      <Link href="/cart" className="text-green-600 hover:text-green-700 font-medium">
                        View in Cart →
                      </Link>
                    )}
                    {isInWishlist(product.id) && (
                      <Link href="/wishlist" className="text-pink-600 hover:text-pink-700 font-medium">
                        View in Wishlist →
                      </Link>
                    )}
                  </div>
                </>
              ) : (
                <div className="space-y-3">
                  <button 
                    disabled 
                    className="w-full bg-gray-300 text-gray-500 py-3 px-6 rounded-lg font-medium cursor-not-allowed"
                  >
                    {product.isComingSoon ? 'Coming Soon' : 'Out of Stock'}
                  </button>
                  <NotifyForm productId={product.id} />
                </div>
              )}
            </div>

            {/* Product Details */}
            <div className="space-y-4 pt-6 border-t border-gray-200">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Product Details</h3>
                <dl className="grid grid-cols-1 gap-3">
                  <div className="flex justify-between">
                    <dt className="text-sm text-gray-600">Weight:</dt>
                    <dd className="text-sm font-medium text-gray-900">{product.weight}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-sm text-gray-600">Shelf Life:</dt>
                    <dd className="text-sm font-medium text-gray-900">{product.shelfLife}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-sm text-gray-600">Category:</dt>
                    <dd className="text-sm font-medium text-gray-900 capitalize">
                      {product.category === 'dayToDay' ? 'Day to Day Item' : 'Pickle'}
                    </dd>
                  </div>
                </dl>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-gray-900 mb-2">Ingredients:</h4>
                <p className="text-sm text-gray-600">{product.ingredients.join(', ')}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
