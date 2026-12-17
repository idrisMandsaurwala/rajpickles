// HelpPage.tsx - FAQs and help information
import type { Metadata } from 'next'
import en from '@/locales/en.json'

export const revalidate = 86400

export const metadata: Metadata = {
  title: 'Help | RajPickles',
  description: en.help.subtitle,
}

export default function HelpPage() {
  const faqs = [
    { q: en.help.faq1Q, a: en.help.faq1A },
    { q: en.help.faq2Q, a: en.help.faq2A },
    { q: en.help.faq3Q, a: en.help.faq3A },
    { q: en.help.faq4Q, a: en.help.faq4A },
    { q: en.help.faq5Q, a: en.help.faq5A }
  ]

  return (
    <div className="bg-white min-h-screen">
      <div className="bg-green-600 text-white py-12">
        <div className="max-w-5xl mx-auto px-4">
          <h1 className="text-4xl font-extrabold">{en.help.title}</h1>
          <p className="mt-2 text-green-100">{en.help.subtitle}</p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-12 space-y-6">
        {faqs.map((f, i) => (
          <div key={i} className="border rounded-lg p-6">
            <h3 className="font-semibold text-gray-900">{f.q}</h3>
            <p className="text-gray-700 mt-2">{f.a}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
