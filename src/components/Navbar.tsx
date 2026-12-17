'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useSession, signOut } from 'next-auth/react'
import { useLanguage } from '@/hooks/useLanguage'
import { useCart } from '@/contexts/CartContext'
import { useWishlist } from '@/contexts/WishlistContext'
import LanguageSwitcher from './LanguageSwitcher'

const NAV_LINKS = [
  { href: '/', key: 'HOME' },
  { href: '/shop', key: 'SHOP' },
  { href: '/about', key: 'ABOUT_US' },
  { href: '/contact', key: 'CONTACT' },
  { href: '/help', key: 'HELP' },
] as const

export default function Navbar() {
  const { getText } = useLanguage()
  const { getTotalItems } = useCart()
  const { getTotalItems: getWishlistItems } = useWishlist()
  const { data: session, status } = useSession()
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const closeMenu = () => setIsMenuOpen(false)
  const handleSignOut = () => {
    closeMenu()
    signOut({ callbackUrl: '/' })
  }

  const accountControl = status === 'loading' ? null : session?.user ? (
    <div className="flex flex-wrap items-center gap-3">
      <Link href="/orders" onClick={closeMenu} className="text-sm hover:text-green-200 transition-colors">
        {getText('MY_ORDERS')}
      </Link>
      {session.user.role === 'admin' && (
        <Link href="/admin/orders" onClick={closeMenu} className="text-sm hover:text-green-200 transition-colors">
          {getText('ADMIN')}
        </Link>
      )}
      <span className="hidden lg:inline text-sm text-green-100" title={session.user.email ?? undefined}>
        {session.user.name || session.user.email}
      </span>
      <button
        type="button"
        onClick={handleSignOut}
        className="bg-green-700 hover:bg-green-800 px-4 py-2 rounded-md transition-colors"
      >
        {getText('SIGN_OUT')}
      </button>
    </div>
  ) : (
    <Link
      href="/auth/signin"
      onClick={closeMenu}
      className="bg-green-700 hover:bg-green-800 px-4 py-2 rounded-md transition-colors"
    >
      {getText('SIGN_IN')}
    </Link>
  )

  return (
    <nav className="bg-green-600 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" onClick={closeMenu} className="flex items-center space-x-2">
            <span className="text-2xl font-bold">RajPickles</span>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-8">
            {NAV_LINKS.map(link => (
              <Link key={link.href} href={link.href} className="hover:text-green-200 transition-colors">
                {getText(link.key)}
              </Link>
            ))}
          </div>

          {/* Right side buttons */}
          <div className="flex items-center space-x-4">
            <LanguageSwitcher />
            <Link href="/wishlist" onClick={closeMenu} className="hover:text-green-200 transition-colors relative" title={getText('WISHLIST')}>
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
              {getWishlistItems() > 0 && (
                <span className="absolute -top-2 -right-2 bg-pink-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold">
                  {getWishlistItems()}
                </span>
              )}
            </Link>
            <Link href="/cart" onClick={closeMenu} className="hover:text-green-200 transition-colors relative" title={getText('CART')}>
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.5 5M7 13l2.5 5m6-5v6a2 2 0 11-4 0v-6m4 0V9a2 2 0 10-4 0v4.01" />
              </svg>
              {getTotalItems() > 0 && (
                <span className="absolute -top-2 -right-2 bg-orange-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold">
                  {getTotalItems()}
                </span>
              )}
            </Link>
            <div className="hidden md:block">{accountControl}</div>

            {/* Mobile menu button */}
            <button
              type="button"
              onClick={() => setIsMenuOpen(open => !open)}
              className="md:hidden text-white hover:text-green-200"
              aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={isMenuOpen}
              aria-controls="mobile-menu"
            >
              {isMenuOpen ? (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isMenuOpen && (
        <div id="mobile-menu" className="md:hidden border-t border-green-500 px-4 pb-4">
          <div className="flex flex-col pt-2">
            {NAV_LINKS.map(link => (
              <Link
                key={link.href}
                href={link.href}
                onClick={closeMenu}
                className="py-2 hover:text-green-200 transition-colors"
              >
                {getText(link.key)}
              </Link>
            ))}
          </div>
          <div className="pt-3">{accountControl}</div>
        </div>
      )}
    </nav>
  )
}
