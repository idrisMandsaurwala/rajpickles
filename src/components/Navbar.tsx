'use client'

import Link from 'next/link'
import { useLanguage } from '@/hooks/useLanguage'
import { useCart } from '@/contexts/CartContext'
import { useWishlist } from '@/contexts/WishlistContext'
import LanguageSwitcher from './LanguageSwitcher'

export default function Navbar() {
  const { getText } = useLanguage()
  const { getTotalItems } = useCart()
  const { getTotalItems: getWishlistItems } = useWishlist()
  return (
    <nav className="bg-green-600 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <span className="text-2xl font-bold">RajPickles</span>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-8">
            <Link href="/" className="hover:text-green-200 transition-colors">
              {getText('HOME')}
            </Link>
            <Link href="/shop" className="hover:text-green-200 transition-colors">
              {getText('SHOP')}
            </Link>
            <Link href="/about" className="hover:text-green-200 transition-colors">
              {getText('ABOUT_US')}
            </Link>
            <Link href="/contact" className="hover:text-green-200 transition-colors">
              {getText('CONTACT')}
            </Link>
            <Link href="/help" className="hover:text-green-200 transition-colors">
              {getText('HELP')}
            </Link>
          </div>

          {/* Right side buttons */}
          <div className="flex items-center space-x-4">
            <LanguageSwitcher />
            <Link href="/wishlist" className="hover:text-green-200 transition-colors relative" title={getText('WISHLIST')}>
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
              {getWishlistItems() > 0 && (
                <span className="absolute -top-2 -right-2 bg-pink-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold">
                  {getWishlistItems()}
                </span>
              )}
            </Link>
            <Link href="/cart" className="hover:text-green-200 transition-colors relative" title={getText('CART')}>
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.5 5M7 13l2.5 5m6-5v6a2 2 0 11-4 0v-6m4 0V9a2 2 0 10-4 0v4.01" />
              </svg>
              {getTotalItems() > 0 && (
                <span className="absolute -top-2 -right-2 bg-orange-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold">
                  {getTotalItems()}
                </span>
              )}
            </Link>
            <Link 
              href="/auth/signin" 
              className="bg-green-700 hover:bg-green-800 px-4 py-2 rounded-md transition-colors"
            >
              {getText('SIGN_IN')}
            </Link>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button className="text-white hover:text-green-200">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </nav>
  )
}
