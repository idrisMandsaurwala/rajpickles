"use client"

import { useState } from "react"
import en from "@/locales/en.json"

interface NotifyFormProps {
  productId: string
  onClose?: () => void
}

export default function NotifyForm({ productId, onClose }: NotifyFormProps) {
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle")
  const [error, setError] = useState<string | null>(null)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setStatus("loading")
    setError(null)

    if (!email.trim() && !phone.trim()) {
      setStatus("error")
      setError(en.notify.validationMissing)
      return
    }

    try {
      const res = await fetch("/api/notify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, email: email.trim() || undefined, phone: phone.trim() || undefined })
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || "Request failed")
      }

      setStatus("success")
      setEmail("")
      setPhone("")
      setTimeout(() => {
        if (onClose) onClose()
      }, 1200)
    } catch (err) {
      setStatus("error")
      setError(err instanceof Error ? err.message : en.notify.error)
    }
  }

  return (
    <div className="p-4 border rounded-lg bg-white">
      <h3 className="text-lg font-semibold text-gray-900">{en.notify.title}</h3>
      <p className="text-gray-600 text-sm mt-1">{en.notify.instruction}</p>
      <form onSubmit={submit} className="mt-3 space-y-3">
        <div>
          <label className="block text-sm text-gray-700">{en.notify.emailLabel}</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
            placeholder="you@example.com"
          />
        </div>
        <div>
          <label className="block text-sm text-gray-700">{en.notify.phoneLabel}</label>
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="mt-1 w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
            placeholder="+44 0123 456789"
          />
        </div>
        <button
          type="submit"
          disabled={status === "loading"}
          className="w-full bg-green-600 text-white py-2.5 rounded-lg font-medium hover:bg-green-700 disabled:opacity-50"
        >
          {status === "loading" ? en.notify.submitting : en.notify.submit}
        </button>
        {status === "success" && (
          <div className="text-green-700 bg-green-50 border border-green-200 rounded-md p-3">{en.notify.success}</div>
        )}
        {status === "error" && (
          <div className="text-red-700 bg-red-50 border border-red-200 rounded-md p-3">{error || en.notify.error}</div>
        )}
        {onClose && (
          <button type="button" onClick={onClose} className="w-full text-sm text-gray-600 hover:text-gray-800 mt-1">Close</button>
        )}
      </form>
    </div>
  )
}
