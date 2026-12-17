"use client"

import en from "@/locales/en.json"

interface PaginationProps {
  page: number
  pageSize: number
  total: number
  onPageChange: (page: number) => void
}

export default function Pagination({ page, pageSize, total, onPageChange }: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const canPrev = page > 1
  const canNext = page < totalPages

  return (
    <div className="flex items-center justify-center gap-3 mt-8">
      <button
        onClick={() => canPrev && onPageChange(page - 1)}
        disabled={!canPrev}
        className="px-4 py-2 rounded-lg border bg-white disabled:opacity-50"
      >
        {en.pagination.previous}
      </button>
      <span className="text-sm text-gray-600">Page {page} of {totalPages}</span>
      <button
        onClick={() => canNext && onPageChange(page + 1)}
        disabled={!canNext}
        className="px-4 py-2 rounded-lg border bg-white disabled:opacity-50"
      >
        {en.pagination.next}
      </button>
    </div>
  )
}
