'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import type { ProductItem } from '@/types/product'
import { lineTotalFor, roundMoney, unitPriceFor } from '@/lib/pricing'

export interface CartItem {
  id: string
  product: ProductItem
  quantity: number
  selectedWeight: string
  packagingNote?: string
  unitPrice: number
  totalPrice: number
}

interface CartContextType {
  cartItems: CartItem[]
  /** False until the saved cart has been read from this browser */
  isLoaded: boolean
  addToCart: (product: ProductItem, quantity: number, selectedWeight: string, packagingNote?: string) => void
  removeFromCart: (itemId: string) => void
  updateCartItemQuantity: (itemId: string, newQuantity: number) => void
  clearCart: () => void
  getTotalItems: () => number
  getTotalPrice: () => number
  isInCart: (productId: string) => boolean
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export function useCart() {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}

interface CartProviderProps {
  children: ReactNode
}

export function CartProvider({ children }: CartProviderProps) {
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [isLoaded, setIsLoaded] = useState(false)

  // Load cart from localStorage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem('rajpickles-cart')
    if (savedCart) {
      try {
        setCartItems(JSON.parse(savedCart))
      } catch (error) {
        console.error('Error loading cart from localStorage:', error)
      }
    }
    setIsLoaded(true)
  }, [])

  // Save cart to localStorage whenever it changes (not before it has been loaded,
  // which would overwrite the saved cart with an empty one)
  useEffect(() => {
    if (!isLoaded) return
    localStorage.setItem('rajpickles-cart', JSON.stringify(cartItems))
  }, [cartItems, isLoaded])

  const addToCart = (
    product: ProductItem, 
    quantity: number, 
    selectedWeight: string, 
    packagingNote?: string
  ) => {
    const itemId = `${product.id}-${selectedWeight}`
    const unitPrice = unitPriceFor(product, selectedWeight)
    const totalPrice = lineTotalFor(product, selectedWeight, quantity)

    const existingItemIndex = cartItems.findIndex(item => item.id === itemId)

    if (existingItemIndex >= 0) {
      // Update existing item
      const updatedItems = [...cartItems]
      updatedItems[existingItemIndex] = {
        ...updatedItems[existingItemIndex],
        quantity: updatedItems[existingItemIndex].quantity + quantity,
        unitPrice,
        totalPrice: roundMoney(unitPrice * (updatedItems[existingItemIndex].quantity + quantity)),
        packagingNote: packagingNote || updatedItems[existingItemIndex].packagingNote
      }
      setCartItems(updatedItems)
    } else {
      // Add new item
      const newItem: CartItem = {
        id: itemId,
        product,
        quantity,
        selectedWeight,
        packagingNote,
        unitPrice,
        totalPrice
      }
      setCartItems(prev => [...prev, newItem])
    }
  }

  const removeFromCart = (itemId: string) => {
    setCartItems(prev => prev.filter(item => item.id !== itemId))
  }

  const updateCartItemQuantity = (itemId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeFromCart(itemId)
      return
    }

    setCartItems(prev => prev.map(item => {
      if (item.id === itemId) {
        const newTotalPrice = roundMoney(item.unitPrice * newQuantity)
        return {
          ...item,
          quantity: newQuantity,
          totalPrice: newTotalPrice
        }
      }
      return item
    }))
  }

  const clearCart = () => {
    setCartItems([])
  }

  const getTotalItems = (): number => {
    return cartItems.reduce((total, item) => total + item.quantity, 0)
  }

  const getTotalPrice = (): number => {
    return roundMoney(cartItems.reduce((total, item) => total + item.totalPrice, 0))
  }

  const isInCart = (productId: string): boolean => {
    return cartItems.some(item => item.product.id === productId)
  }

  const contextValue: CartContextType = {
    cartItems,
    isLoaded,
    addToCart,
    removeFromCart,
    updateCartItemQuantity,
    clearCart,
    getTotalItems,
    getTotalPrice,
    isInCart
  }

  return (
    <CartContext.Provider value={contextValue}>
      {children}
    </CartContext.Provider>
  )
}
