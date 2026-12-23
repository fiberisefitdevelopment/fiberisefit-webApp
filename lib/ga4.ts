// Google Analytics 4 ecommerce events.
//
// GA4 (G-5MXT2WHDE9) is installed by the Google tag inside GTM-W8MBF3JG.
// We send events with gtag(), addressed only to the GA4 property so the
// Google Ads tags on the page don't receive them as extra conversions.
//
// The site sends the shopping events that happen on our pages:
//   view_item, add_to_wishlist, add_to_cart, remove_from_cart, view_cart
// GoKwik sends the checkout events from its own GA4 integration:
//   begin_checkout, add_shipping_info, add_payment_info, purchase
// so they are NOT sent from here (that would count every order twice).

export const GA4_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA4_ID || 'G-5MXT2WHDE9'

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
  }
}

export type Ga4Item = {
  item_id: string
  item_name: string
  price: number
  quantity: number
  item_brand?: string
  item_variant?: string
}

function gtag(...args: unknown[]) {
  if (typeof window === 'undefined') return
  if (typeof window.gtag === 'function') {
    window.gtag(...args)
    return
  }
  window.dataLayer = window.dataLayer || []
  // gtag() pushes its `arguments` object; mimic that exactly.
  // eslint-disable-next-line prefer-rest-params
  ;(function () { window.dataLayer!.push(arguments) } as (...a: unknown[]) => void)(...args)
}

export function trackGa4Event(
  name: string,
  items: Ga4Item[],
  value: number,
  extra?: Record<string, unknown>
) {
  if (!items.length) return
  gtag('event', name, {
    send_to: GA4_MEASUREMENT_ID,
    currency: 'INR',
    value: Math.round((Number(value) || 0) * 100) / 100,
    items: items.map((item) => ({ item_brand: 'FIBERISE', ...item })),
    ...extra,
  })
}
