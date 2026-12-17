// Checkout rules: checking the cart and delivery details, pricing everything from the database,
// and placing cash-on-delivery orders. Used by the checkout and order API routes.
import type { Prisma, PrismaClient } from '@prisma/client'
import prisma from '@/lib/prisma'
import { toProductItem } from '@/lib/products'
import {
  allowedWeightsFor,
  formatPrice,
  lineTotalFor,
  packsPerItem,
  roundMoney,
  unitPriceFor,
} from '@/lib/pricing'
import { escapeHtml } from '@/lib/html'
import { sendEmail } from '@/lib/notify'
import { orderReference } from '@/lib/order-status'

const MAX_LINES = 50
const MAX_QUANTITY = 99

export interface CartLineInput {
  productId: string
  weight: string
  quantity: number
  packagingNote?: string
}

export interface DeliveryDetails {
  customerName: string
  phone: string
  addressLine1: string
  addressLine2?: string
  city: string
  postcode: string
  deliveryNotes?: string
}

type Result<T> = { ok: true; value: T } | { ok: false; error: string }

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

export function parseCartLines(value: unknown): Result<CartLineInput[]> {
  if (!Array.isArray(value) || value.length === 0) {
    return { ok: false, error: 'Your cart is empty' }
  }
  if (value.length > MAX_LINES) {
    return { ok: false, error: `An order can have at most ${MAX_LINES} different items` }
  }

  const lines: CartLineInput[] = []
  for (const raw of value) {
    const item = (raw ?? {}) as Record<string, unknown>
    const productId = text(item.productId)
    const weight = text(item.weight)
    const packagingNote = text(item.packagingNote)
    const quantity = item.quantity

    if (!productId || productId.length > 100 || !weight || weight.length > 10) {
      return { ok: false, error: 'Your cart contains an invalid item' }
    }
    if (typeof quantity !== 'number' || !Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
      return { ok: false, error: `Quantities must be whole numbers from 1 to ${MAX_QUANTITY}` }
    }
    if (packagingNote.length > 300) {
      return { ok: false, error: 'Packaging notes can be at most 300 characters' }
    }
    lines.push({ productId, weight, quantity, packagingNote: packagingNote || undefined })
  }
  return { ok: true, value: lines }
}

const PHONE_PATTERN = /^\+?[\d\s()-]{7,20}$/
const POSTCODE_PATTERN = /^[A-Z0-9][A-Z0-9 -]{1,11}$/

export function parseDeliveryDetails(value: unknown): Result<DeliveryDetails> {
  const input = (value ?? {}) as Record<string, unknown>
  const details = {
    customerName: text(input.customerName),
    phone: text(input.phone),
    addressLine1: text(input.addressLine1),
    addressLine2: text(input.addressLine2),
    city: text(input.city),
    postcode: text(input.postcode).toUpperCase(),
    deliveryNotes: text(input.deliveryNotes),
  }

  if (!details.customerName || details.customerName.length > 80) {
    return { ok: false, error: 'Please enter your full name (up to 80 characters)' }
  }
  if (!PHONE_PATTERN.test(details.phone) || details.phone.replace(/\D/g, '').length < 7) {
    return { ok: false, error: 'Please enter a valid phone number so the courier can reach you' }
  }
  if (!details.addressLine1 || details.addressLine1.length > 120) {
    return { ok: false, error: 'Please enter your address (up to 120 characters)' }
  }
  if (details.addressLine2.length > 120) {
    return { ok: false, error: 'Address line 2 can be at most 120 characters' }
  }
  if (!details.city || details.city.length > 60) {
    return { ok: false, error: 'Please enter your town or city' }
  }
  if (!POSTCODE_PATTERN.test(details.postcode)) {
    return { ok: false, error: 'Please enter a valid postcode' }
  }
  if (details.deliveryNotes.length > 500) {
    return { ok: false, error: 'Delivery notes can be at most 500 characters' }
  }

  return {
    ok: true,
    value: {
      ...details,
      addressLine2: details.addressLine2 || undefined,
      deliveryNotes: details.deliveryNotes || undefined,
    },
  }
}

export interface PricedLine {
  productId: string
  productName: string
  image: string
  weight: string
  quantity: number
  unitPrice: number
  lineTotal: number
  /** Base-weight packs this line takes from stock */
  stockUnits: number
  packagingNote?: string
  /** Why this line cannot be ordered, if it cannot */
  problem?: string
}

export interface PricedCart {
  lines: PricedLine[]
  total: number
  problems: string[]
}

type Db = PrismaClient | Prisma.TransactionClient

/** Prices the cart from the database and checks that every line can be ordered. */
export async function priceCart(lines: CartLineInput[], db: Db = prisma): Promise<PricedCart> {
  const ids = [...new Set(lines.map(line => line.productId))]
  const rows = await db.product.findMany({ where: { id: { in: ids } } })
  const products = new Map(rows.map(row => [row.id, toProductItem(row)]))

  // The same product can be in the cart at several weights, so stock is checked per product
  const packsNeeded = new Map<string, number>()

  const priced: PricedLine[] = lines.map(line => {
    const product = products.get(line.productId)
    const base = {
      productId: line.productId,
      productName: product?.name ?? 'Unknown product',
      image: product?.images[0] ?? '',
      weight: line.weight,
      quantity: line.quantity,
      packagingNote: line.packagingNote,
    }

    if (!product) {
      return { ...base, unitPrice: 0, lineTotal: 0, stockUnits: 0, problem: 'This product is no longer sold' }
    }
    if (!allowedWeightsFor(product).includes(line.weight)) {
      return { ...base, unitPrice: 0, lineTotal: 0, stockUnits: 0, problem: `${line.weight} is not available for this product` }
    }

    const stockUnits = packsPerItem(product, line.weight) * line.quantity
    packsNeeded.set(product.id, (packsNeeded.get(product.id) ?? 0) + stockUnits)

    let problem: string | undefined
    if (product.isComingSoon) problem = 'Coming soon, not available to order yet'
    else if (product.stock <= 0) problem = 'Out of stock'

    return {
      ...base,
      unitPrice: unitPriceFor(product, line.weight),
      lineTotal: lineTotalFor(product, line.weight, line.quantity),
      stockUnits,
      problem,
    }
  })

  for (const line of priced) {
    const product = products.get(line.productId)
    if (!product || line.problem) continue
    if ((packsNeeded.get(product.id) ?? 0) > product.stock) {
      line.problem = `Not enough in stock (${product.stock} × ${product.weight} left). Please choose a smaller weight or quantity.`
    }
  }

  const problems = priced
    .filter(line => line.problem)
    .map(line => `${line.productName} (${line.weight}): ${line.problem}`)
  const total = roundMoney(priced.reduce((sum, line) => sum + (line.problem ? 0 : line.lineTotal), 0))

  return { lines: priced, total, problems }
}

export class CheckoutError extends Error {
  constructor(public readonly problems: string[]) {
    super(problems.join('; '))
  }
}

/**
 * Creates a cash-on-delivery order and takes its items out of stock in one transaction,
 * so either both happen or neither does.
 */
export async function placeOrder(
  user: { id: string; email: string },
  lines: CartLineInput[],
  delivery: DeliveryDetails
) {
  return prisma.$transaction(async (tx) => {
    const cart = await priceCart(lines, tx)
    if (cart.problems.length > 0) throw new CheckoutError(cart.problems)

    const packsByProduct = new Map<string, { packs: number; name: string }>()
    for (const line of cart.lines) {
      const entry = packsByProduct.get(line.productId) ?? { packs: 0, name: line.productName }
      entry.packs += line.stockUnits
      packsByProduct.set(line.productId, entry)
    }

    for (const [productId, { packs, name }] of packsByProduct) {
      // Only succeeds while enough stock is left, so two orders at the same moment cannot oversell
      const updated = await tx.product.updateMany({
        where: { id: productId, isComingSoon: false, stock: { gte: packs } },
        data: { stock: { decrement: packs } },
      })
      if (updated.count === 0) {
        throw new CheckoutError([`${name}: not enough left in stock`])
      }
    }

    return tx.order.create({
      data: {
        userId: user.id,
        customerEmail: user.email,
        total: cart.total,
        status: 'pending',
        paymentMethod: 'cash_on_delivery',
        ...delivery,
        items: {
          create: cart.lines.map(line => ({
            productId: line.productId,
            productName: line.productName,
            weight: line.weight,
            quantity: line.quantity,
            unitPrice: line.unitPrice,
            lineTotal: line.lineTotal,
            stockUnits: line.stockUnits,
            packagingNote: line.packagingNote,
          })),
        },
      },
      include: { items: true },
    })
  })
}

export type OrderWithItems = Prisma.OrderGetPayload<{ include: { items: true } }>

function isEmailConfigured(): boolean {
  return Boolean(
    (process.env.SENDGRID_API_KEY && process.env.SENDGRID_FROM_EMAIL) || process.env.RESEND_API_KEY
  )
}

function orderDetailsHtml(order: OrderWithItems): string {
  const rows = order.items
    .map(item => `
      <tr>
        <td style="padding:4px 8px;">${escapeHtml(item.productName)} (${escapeHtml(item.weight)})${
          item.packagingNote ? `<br><small>Packaging: ${escapeHtml(item.packagingNote)}</small>` : ''
        }</td>
        <td style="padding:4px 8px; text-align:center;">${item.quantity}</td>
        <td style="padding:4px 8px; text-align:right;">${formatPrice(item.lineTotal)}</td>
      </tr>`)
    .join('')
  const address = [order.addressLine1, order.addressLine2, order.city, order.postcode]
    .filter(Boolean)
    .map(part => escapeHtml(part as string))
    .join('<br>')

  return `
    <table style="border-collapse:collapse; margin:12px 0;">
      <tr><th style="padding:4px 8px; text-align:left;">Item</th><th style="padding:4px 8px;">Qty</th><th style="padding:4px 8px; text-align:right;">Price</th></tr>
      ${rows}
      <tr><td style="padding:8px;" colspan="2"><strong>Total to pay in cash on delivery</strong></td><td style="padding:8px; text-align:right;"><strong>${formatPrice(order.total)}</strong></td></tr>
    </table>
    <p><strong>Deliver to:</strong><br>${escapeHtml(order.customerName)}<br>${address}<br>Phone: ${escapeHtml(order.phone)}</p>
    ${order.deliveryNotes ? `<p><strong>Delivery notes:</strong> ${escapeHtml(order.deliveryNotes)}</p>` : ''}`
}

function orderDetailsText(order: OrderWithItems): string {
  const items = order.items
    .map(item => `- ${item.productName} (${item.weight}) x${item.quantity}: ${formatPrice(item.lineTotal)}`)
    .join('\n')
  const address = [order.addressLine1, order.addressLine2, order.city, order.postcode].filter(Boolean).join(', ')
  return `${items}\nTotal to pay in cash on delivery: ${formatPrice(order.total)}\n\nDeliver to: ${order.customerName}, ${address}\nPhone: ${order.phone}${
    order.deliveryNotes ? `\nDelivery notes: ${order.deliveryNotes}` : ''
  }`
}

/**
 * Emails the customer a confirmation and the shop owner (CONTACT_TO_EMAIL) a new-order alert.
 * Does nothing if no email provider is configured; a failed email never affects the order.
 */
export async function sendOrderEmails(order: OrderWithItems): Promise<void> {
  if (!isEmailConfigured()) return

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
  const reference = orderReference(order.id)
  const wrap = (body: string) => `<div style="font-family: Arial, sans-serif; line-height: 1.6;">${body}</div>`

  const emails = [
    sendEmail(
      order.customerEmail,
      `Your RajPickles order ${reference}`,
      wrap(`
        <h2>Thank you for your order!</h2>
        <p>Order reference: <strong>${reference}</strong></p>
        <p>Please have the cash ready when your order arrives.</p>
        ${orderDetailsHtml(order)}
        <p><a href="${siteUrl}/orders/${order.id}">View your order</a></p>
        <p>RajPickles</p>`),
      `Thank you for your order!\nOrder reference: ${reference}\nPlease have the cash ready when your order arrives.\n\n${orderDetailsText(order)}\n\nView your order: ${siteUrl}/orders/${order.id}`
    ),
  ]

  const ownerEmail = process.env.CONTACT_TO_EMAIL
  if (ownerEmail) {
    emails.push(
      sendEmail(
        ownerEmail,
        `New order ${reference}: ${formatPrice(order.total)} cash on delivery`,
        wrap(`
          <h2>New cash-on-delivery order</h2>
          <p>Order reference: <strong>${reference}</strong><br>Customer email: ${escapeHtml(order.customerEmail)}</p>
          ${orderDetailsHtml(order)}
          <p><a href="${siteUrl}/admin/orders">Manage orders</a></p>`),
        `New cash-on-delivery order ${reference}\nCustomer email: ${order.customerEmail}\n\n${orderDetailsText(order)}\n\nManage orders: ${siteUrl}/admin/orders`
      )
    )
  }

  const results = await Promise.allSettled(emails)
  for (const result of results) {
    if (result.status === 'rejected') console.error('Order email failed for order', order.id, result.reason)
  }
}
