'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import type { ProductItem } from '@/types/product'

export interface WishlistItem {
  id: string
  product: ProductItem
  addedAt: Date
}

interface WishlistContextType {
  wishlistItems: WishlistItem[]
  addToWishlist: (product: ProductItem) => void
  removeFromWishlist: (productId: string) => void
  clearWishlist: () => void
  isInWishlist: (productId: string) => boolean
  getTotalItems: () => number
  moveToCart?: (productId: string, quantity?: number, selectedWeight?: string) => void
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined)

interface WishlistProviderProps {
  children: ReactNode
}

export function WishlistProvider({ children }: WishlistProviderProps) {
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([])

  // Load wishlist from localStorage on component mount
  useEffect(() => {
    const savedWishlist = localStorage.getItem('rajpickles-wishlist')
    if (savedWishlist) {
      try {
        const parsedWishlist = JSON.parse(savedWishlist)
        // Convert date strings back to Date objects
        const wishlistWithDates = parsedWishlist.map((item: Omit<WishlistItem, 'addedAt'> & { addedAt: string }) => ({
          ...item,
          addedAt: new Date(item.addedAt)
        }))
        setWishlistItems(wishlistWithDates)
      } catch (error) {
        console.error('Error loading wishlist from localStorage:', error)
        localStorage.removeItem('rajpickles-wishlist')
      }
    }
  }, [])

  // Save wishlist to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('rajpickles-wishlist', JSON.stringify(wishlistItems))
  }, [wishlistItems])

  const addToWishlist = (product: ProductItem) => {
    // Check if product is already in wishlist
    const existingItem = wishlistItems.find(item => item.product.id === product.id)
    if (existingItem) {
      console.log('Product already in wishlist')
      return
    }

    const newWishlistItem: WishlistItem = {
      id: `wishlist-${product.id}-${Date.now()}`,
      product,
      addedAt: new Date()
    }

    setWishlistItems(prevItems => [...prevItems, newWishlistItem])
  }

  const removeFromWishlist = (productId: string) => {
    setWishlistItems(prevItems => 
      prevItems.filter(item => item.product.id !== productId)
    )
  }

  const clearWishlist = () => {
    setWishlistItems([])
  }

  const isInWishlist = (productId: string): boolean => {
    return wishlistItems.some(item => item.product.id === productId)
  }

  const getTotalItems = (): number => {
    return wishlistItems.length
  }

  const contextValue: WishlistContextType = {
    wishlistItems,
    addToWishlist,
    removeFromWishlist,
    clearWishlist,
    isInWishlist,
    getTotalItems
  }

  return (
    <WishlistContext.Provider value={contextValue}>
      {children}
    </WishlistContext.Provider>
  )
}

export function useWishlist(): WishlistContextType {
  const context = useContext(WishlistContext)
  if (context === undefined) {
    throw new Error('useWishlist must be used within a WishlistProvider')
  }
  return context
}
