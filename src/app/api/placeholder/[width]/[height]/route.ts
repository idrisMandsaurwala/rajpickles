import { NextResponse } from 'next/server'

export const revalidate = 31536000 // 1 year

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ width: string; height: string }> }
) {
  const { width, height } = await params
  const w = Math.max(1, Math.min(4000, parseInt(width, 10) || 400))
  const h = Math.max(1, Math.min(4000, parseInt(height, 10) || 400))

  const bg = '#e5e7eb'
  const fg = '#374151'
  const text = `RajPickles ${w}x${h}`

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
  <rect width="100%" height="100%" fill="${bg}"/>
  <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="${fg}" font-family="Arial, Helvetica, sans-serif" font-size="${Math.round(Math.min(w, h) / 12)}">
    ${text}
  </text>
</svg>`

  return new NextResponse(svg, {
    status: 200,
    headers: {
      'Content-Type': 'image/svg+xml',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  })
}
