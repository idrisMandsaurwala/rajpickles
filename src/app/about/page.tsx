// AboutPage.tsx - Company story, mission, and CTA
import type { Metadata } from 'next'
import Link from 'next/link'
import en from '@/locales/en.json'

export const revalidate = 86400 // Revalidate once per day

export const metadata: Metadata = {
  title: 'About Us | RajPickles',
  description: en.about.subtitle,
}

export default function AboutPage() {
  return (
    <div className="bg-white">
      <div className="bg-green-600 text-white py-12">
        <div className="max-w-5xl mx-auto px-4">
          <h1 className="text-4xl font-extrabold">{en.about.title}</h1>
          <p className="mt-2 text-green-100">{en.about.subtitle}</p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-12 space-y-12">
        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-gray-900">{en.about.story}</h2>
          <p className="text-gray-700 leading-relaxed">
            {en.about.storyText}
          </p>
        </section>

        <section className="bg-green-50 border border-green-100 rounded-xl p-8">
          <h3 className="text-xl font-semibold text-gray-900">{en.about.mission}</h3>
          <p className="text-gray-700 mt-3">
            {en.about.missionText}
          </p>
        </section>

        <div className="bg-gray-50 border rounded-xl p-8">
          <p className="text-gray-700 text-center mb-6">
            {en.about.cta}
          </p>
          <div className="text-center">
            <Link href="/shop" className="inline-block bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors">
              {en.about.shopNow}
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
