'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { ProductItem } from '@/data/productData'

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
  }, [])

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('rajpickles-cart', JSON.stringify(cartItems))
  }, [cartItems])

  const calculateItemPrice = (product: ProductItem, quantity: number, selectedWeight: string): number => {
    const baseWeight = parseFloat(product.weight.replace(/[^\d.]/g, '')) / 1000 // Convert to kg
    const selectedWeightKg = parseFloat(selectedWeight.replace(/[^\d.]/g, '')) / 
      (selectedWeight.includes('kg') ? 1 : 1000) // Convert to kg if needed
    
    const multiplier = selectedWeightKg / baseWeight
    return product.price * multiplier * quantity
  }

  const addToCart = (
    product: ProductItem, 
    quantity: number, 
    selectedWeight: string, 
    packagingNote?: string
  ) => {
    const itemId = `${product.id}-${selectedWeight}`
    const unitPrice = calculateItemPrice(product, 1, selectedWeight)
    const totalPrice = calculateItemPrice(product, quantity, selectedWeight)

    const existingItemIndex = cartItems.findIndex(item => item.id === itemId)

    if (existingItemIndex >= 0) {
      // Update existing item
      const updatedItems = [...cartItems]
      updatedItems[existingItemIndex] = {
        ...updatedItems[existingItemIndex],
        quantity: updatedItems[existingItemIndex].quantity + quantity,
        totalPrice: updatedItems[existingItemIndex].totalPrice + totalPrice,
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
        const newTotalPrice = item.unitPrice * newQuantity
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
    return cartItems.reduce((total, item) => total + item.totalPrice, 0)
  }

  const isInCart = (productId: string): boolean => {
    return cartItems.some(item => item.product.id === productId)
  }

  const contextValue: CartContextType = {
    cartItems,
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
