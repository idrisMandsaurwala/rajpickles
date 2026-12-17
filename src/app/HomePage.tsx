// HomePage.tsx - Landing page with hero, categories, features, and CTA sections
'use client'

import Link from 'next/link'
import en from '@/locales/en.json'

export default function HomePage() {
  return (
    <div className="bg-white">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-green-600 to-green-800 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              {en.home.heroTitle}
            </h1>
            <p className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto">
              {en.home.heroSubtitle}
            </p>
            <Link 
              href="/shop" 
              className="bg-white text-green-600 px-8 py-4 rounded-lg text-lg font-semibold hover:bg-gray-100 transition-colors inline-block"
            >
              {en.home.shopNow}
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Categories */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-800">
            {en.home.categoriesTitle}
          </h2>
          
          <div className="grid md:grid-cols-2 gap-8">
            {/* Pickles Category */}
            <div className="bg-gradient-to-br from-orange-100 to-red-100 rounded-xl p-8 text-center hover:shadow-lg transition-shadow">
              <div className="text-6xl mb-4">🥒</div>
              <h3 className="text-2xl font-bold mb-4 text-gray-800">{en.home.picklesTitle}</h3>
              <p className="text-gray-600 mb-6">
                {en.home.picklesDesc}
              </p>
              <Link 
                href="/shop?category=pickle" 
                className="bg-orange-500 text-white px-6 py-3 rounded-lg hover:bg-orange-600 transition-colors inline-block"
              >
                {en.home.explorePickles}
              </Link>
            </div>

            {/* Day to Day Items Category */}
            <div className="bg-gradient-to-br from-yellow-100 to-orange-100 rounded-xl p-8 text-center hover:shadow-lg transition-shadow">
              <div className="text-6xl mb-4">🍛</div>
              <h3 className="text-2xl font-bold mb-4 text-gray-800">{en.home.dayToDayTitle}</h3>
              <p className="text-gray-600 mb-6">
                {en.home.dayToDayDesc}
              </p>
              <Link 
                href="/shop?category=dayToDay" 
                className="bg-yellow-500 text-white px-6 py-3 rounded-lg hover:bg-yellow-600 transition-colors inline-block"
              >
                {en.home.exploreDayToDay}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-gray-50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-800">
            {en.home.whyTitle}
          </h2>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="text-4xl mb-4">🌿</div>
              <h3 className="text-xl font-semibold mb-3 text-gray-800">{en.home.feature1Title}</h3>
              <p className="text-gray-600">
                {en.home.feature1Desc}
              </p>
            </div>
            
            <div className="text-center">
              <div className="text-4xl mb-4">🚚</div>
              <h3 className="text-xl font-semibold mb-3 text-gray-800">{en.home.feature2Title}</h3>
              <p className="text-gray-600">
                {en.home.feature2Desc}
              </p>
            </div>
            
            <div className="text-center">
              <div className="text-4xl mb-4">👨‍🍳</div>
              <h3 className="text-xl font-semibold mb-3 text-gray-800">{en.home.feature3Title}</h3>
              <p className="text-gray-600">
                {en.home.feature3Desc}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="bg-green-600 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">
            {en.home.ctaTitle}
          </h2>
          <p className="text-xl mb-8">
            {en.home.ctaSubtitle}
          </p>
          <div className="space-x-4">
            <Link 
              href="/shop" 
              className="bg-white text-green-600 px-8 py-4 rounded-lg text-lg font-semibold hover:bg-gray-100 transition-colors inline-block"
            >
              {en.home.startShopping}
            </Link>
            <Link 
              href="/about" 
              className="border-2 border-white text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-white hover:text-green-600 transition-colors inline-block"
            >
              {en.home.learnMore}
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
