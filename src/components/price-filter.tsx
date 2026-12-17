"use client"

import en from "@/locales/en.json"

interface PriceFilterProps {
  minPrice: string
  maxPrice: string
  onChangeMin: (v: string) => void
  onChangeMax: (v: string) => void
}

export default function PriceFilter({ minPrice, maxPrice, onChangeMin, onChangeMax }: PriceFilterProps) {
  return (
    <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
      <div className="flex items-center gap-2">
        <label className="text-sm text-gray-700 w-24">{en.shop.priceMin}</label>
        <input
          inputMode="decimal"
          value={minPrice}
          onChange={(e) => onChangeMin(e.target.value)}
          className="w-full sm:w-40 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
          placeholder="0"
        />
      </div>
      <div className="flex items-center gap-2">
        <label className="text-sm text-gray-700 w-24">{en.shop.priceMax}</label>
        <input
          inputMode="decimal"
          value={maxPrice}
          onChange={(e) => onChangeMax(e.target.value)}
          className="w-full sm:w-40 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
          placeholder="100"
        />
      </div>
    </div>
  )
}
