// ContactPage.tsx - Contact form with email/SMS submission
'use client'

import { useState } from 'react'
import en from '@/locales/en.json'

export const revalidate = 0 // do not cache this page content aggressively due to form

export default function ContactPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')
  const [error, setError] = useState<string | null>(null)

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setStatus('submitting')
    setError(null)

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message })
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || 'Failed to send message')
      }
      setStatus('success')
      setName('')
      setEmail('')
      setMessage('')
    } catch (err: any) {
      setStatus('error')
      setError(err?.message || 'Something went wrong')
    }
  }

  return (
    <div className="bg-white min-h-screen">
      <div className="bg-green-600 text-white py-12">
        <div className="max-w-5xl mx-auto px-4">
          <h1 className="text-4xl font-extrabold">{en.contact.title}</h1>
          <p className="mt-2 text-green-100">{en.contact.subtitle}</p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-12 grid md:grid-cols-2 gap-8">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Get in touch</h2>
          <p className="text-gray-600 mt-2">Questions about products, bulk orders, or delivery? Send us a message.</p>
          <div className="mt-6 space-y-2 text-gray-700">
            <p><strong>Email:</strong> hello@rajpickles.example</p>
            <p><strong>Phone:</strong> +44 0000 000 000</p>
            <p><strong>Hours:</strong> Mon–Sat, 9am–6pm</p>
          </div>
        </div>

        <form onSubmit={onSubmit} className="bg-gray-50 border border-gray-200 rounded-xl p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">{en.contact.nameLabel}</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="Your name"
              required
              maxLength={80}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">{en.contact.emailLabel}</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="you@example.com"
              required
              maxLength={120}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">{en.contact.messageLabel}</label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="mt-1 w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder={en.contact.messagePlaceholder}
              rows={5}
              required
              maxLength={2000}
            />
          </div>
          <button
            type="submit"
            disabled={status==='submitting'}
            className="w-full bg-green-600 text-white py-2.5 rounded-lg font-medium hover:bg-green-700 disabled:opacity-50"
          >
            {status==='submitting' ? en.contact.sending : en.contact.submit}
          </button>
          {status==='success' && (
            <div className="text-green-700 bg-green-50 border border-green-200 rounded-md p-3">{en.contact.success}</div>
          )}
          {status==='error' && (
            <div className="text-red-700 bg-red-50 border border-red-200 rounded-md p-3">{error || en.contact.error}</div>
          )}
        </form>
      </div>
    </div>
  )
}
