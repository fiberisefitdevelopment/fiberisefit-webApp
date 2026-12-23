import { trackOpenAiCheckout, trackOpenAiContents } from '@/lib/openai-pixel'
import { trackGa4Event, type Ga4Item } from '@/lib/ga4'

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void
  }
}

export function shopifyNumericId(value?: string | null): string {
  if (!value) return ''
  const clean = String(value).split('::')[0]
  const last = clean.split('/').pop() || clean
  const digits = last.match(/\d+/)
  return digits ? digits[0] : ''
}

function uniqueNumericIds(ids: Array<string | null | undefined>): string[] {
  return [...new Set(ids.map((id) => shopifyNumericId(id)).filter(Boolean))]
}

export function trackMetaEvent(event: string, params?: Record<string, unknown>) {
  if (typeof window === 'undefined' || typeof window.fbq !== 'function') return
  window.fbq('track', event, params)
}

type PixelProduct = {
  contentName: string
  contentIds: Array<string | null | undefined>
  value: number
  quantity?: number
}

function productPayload(item: PixelProduct) {
  const ids = uniqueNumericIds(item.contentIds)
  const quantity = item.quantity && item.quantity > 0 ? item.quantity : 1
  return {
    content_ids: ids,
    content_type: 'product' as const,
    content_name: item.contentName,
    contents: ids.map((id) => ({ id, quantity })),
    value: item.value,
    currency: 'INR',
    num_items: quantity,
  }
}

function trackOpenAiFromProduct(
  event: 'contents_viewed' | 'items_added',
  item: PixelProduct
) {
  trackOpenAiContents(event, {
    contentName: item.contentName,
    contentIds: uniqueNumericIds(item.contentIds),
    value: item.value,
    quantity: item.quantity,
  })
}

// One GA4 item from our pixel product. `value` is the line total.
function ga4Item(item: PixelProduct): Ga4Item | null {
  const ids = uniqueNumericIds(item.contentIds)
  if (!ids.length) return null
  const quantity = item.quantity && item.quantity > 0 ? item.quantity : 1
  const variant = ids.length > 1 ? ids[ids.length - 1] : undefined
  return {
    item_id: ids[0],
    item_name: item.contentName,
    price: Math.round(((Number(item.value) || 0) / quantity) * 100) / 100,
    quantity,
    ...(variant ? { item_variant: variant } : {}),
  }
}

let lastGa4View = { key: '', at: 0 }

function trackGa4FromProducts(name: string, items: PixelProduct[], value?: number) {
  const list = items.map(ga4Item).filter((i): i is Ga4Item => i !== null)
  if (name === 'view_item' && list.length) {
    // The same product view can re-render twice in a row; count it once.
    const key = list.map((i) => `${i.item_id}:${i.item_variant || ''}:${i.price}`).join('|')
    const now = Date.now()
    if (key === lastGa4View.key && now - lastGa4View.at < 3000) return
    lastGa4View = { key, at: now }
  }
  const total = value ?? items.reduce((sum, i) => sum + (Number(i.value) || 0), 0)
  trackGa4Event(name, list, total)
}

export function trackViewContent(item: PixelProduct) {
  const payload = productPayload(item)
  if (!payload.content_ids.length) return
  trackMetaEvent('ViewContent', payload)
  trackOpenAiFromProduct('contents_viewed', item)
  trackGa4FromProducts('view_item', [item])
}

export function trackAddToWishlist(item: PixelProduct) {
  const payload = productPayload(item)
  if (!payload.content_ids.length) return
  trackMetaEvent('AddToWishlist', payload)
  trackGa4FromProducts('add_to_wishlist', [item])
}

export function trackAddToCart(item: PixelProduct) {
  const payload = productPayload(item)
  if (!payload.content_ids.length) return
  trackMetaEvent('AddToCart', payload)
  trackOpenAiFromProduct('items_added', item)
  trackGa4FromProducts('add_to_cart', [item])
}

export function trackRemoveFromCart(item: PixelProduct) {
  trackGa4FromProducts('remove_from_cart', [item])
}

export function trackViewCart(items: PixelProduct[], value: number) {
  trackGa4FromProducts('view_cart', items, value)
}

type GokwikOrderProduct = {
  product_id?: string | number
  product_variant_id?: string | number
  product_name?: string
  product_quantity?: number
  product_price?: number
}

type GokwikOrderData = {
  order_id?: string
  order_number?: string
  total_amount?: number
  currency?: string
  product_details?: GokwikOrderProduct[]
}

const trackedPurchaseIds = new Set<string>()

let paymentInfoTracked = false

export function trackAddPaymentInfoFromGokwik(data: GokwikOrderData | Record<string, unknown> | null | undefined) {
  if (!data || paymentInfoTracked) return
  paymentInfoTracked = true
  const order = data as GokwikOrderData & { payment_mode_selected?: string; payment_method?: string }
  const products = Array.isArray(order.product_details) ? order.product_details : []
  const contentIds = [
    ...new Set(
      products
        .map((item) => shopifyNumericId(String(item.product_variant_id || item.product_id || '')))
        .filter(Boolean)
    ),
  ]
  trackMetaEvent('AddPaymentInfo', {
    value: Number(order.total_amount) || 0,
    currency: order.currency || 'INR',
    content_type: 'product',
    content_ids: contentIds,
    contents: products.map((item) => ({
      id: shopifyNumericId(String(item.product_variant_id || item.product_id || '')),
      quantity: Number(item.product_quantity) || 1,
    })),
  })
}

export function trackPurchaseFromGokwik(data: GokwikOrderData | Record<string, unknown> | null | undefined) {
  if (!data) return
  const order = data as GokwikOrderData
  const orderId = String(order.order_id || order.order_number || '').trim()
  const total = Number(order.total_amount)
  if (!orderId && !(total > 0)) return
  if (orderId) {
    if (trackedPurchaseIds.has(orderId)) return
    trackedPurchaseIds.add(orderId)
  }

  const products = Array.isArray(order.product_details) ? order.product_details : []
  const contentIds = [
    ...new Set(
      products
        .map((item) => shopifyNumericId(String(item.product_variant_id || item.product_id || '')))
        .filter(Boolean)
    ),
  ]

  trackMetaEvent('Purchase', {
    value: total || 0,
    currency: order.currency || 'INR',
    content_type: 'product',
    content_ids: contentIds,
    contents: products.map((item) => ({
      id: shopifyNumericId(String(item.product_variant_id || item.product_id || '')),
      quantity: Number(item.product_quantity) || 1,
      item_price: Number(item.product_price) || 0,
    })),
    content_name: products.map((item) => item.product_name).filter(Boolean).join(', '),
    num_items: products.reduce((sum, item) => sum + (Number(item.product_quantity) || 1), 0),
    order_id: orderId || undefined,
  })
}

export function trackInitiateCheckout(items: PixelProduct[], value: number) {
  const ids = uniqueNumericIds(items.flatMap((item) => item.contentIds))
  if (!ids.length) return
  trackMetaEvent('InitiateCheckout', {
    content_ids: ids,
    content_type: 'product',
    contents: items.flatMap((item) =>
      uniqueNumericIds(item.contentIds).map((id) => ({
        id,
        quantity: item.quantity && item.quantity > 0 ? item.quantity : 1,
      }))
    ),
    value,
    currency: 'INR',
    num_items: items.reduce((sum, item) => sum + (item.quantity || 1), 0),
  })
  trackOpenAiCheckout(
    items.map((item) => ({
      contentName: item.contentName,
      contentIds: uniqueNumericIds(item.contentIds),
      value: item.value,
      quantity: item.quantity,
    })),
    value
  )
}
