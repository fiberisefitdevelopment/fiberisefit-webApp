export type GokwikMerchantInfo = {
  mid: string
  environment: string
  type: 'merchantInfo'
  storeId?: string | number
  shopDomain?: string
  fbPixel?: string
  cart?: { id: string }
}

function clearScrollLock() {
  if (typeof document === 'undefined') return
  const html = document.documentElement
  const body = document.body
  html.classList.remove('gokwik-open')
  for (const el of [html, body]) {
    el.style.removeProperty('overflow')
    el.style.removeProperty('overflow-x')
    el.style.removeProperty('overflow-y')
    el.style.removeProperty('height')
    el.style.removeProperty('max-height')
    el.style.removeProperty('position')
    el.style.removeProperty('top')
    el.style.removeProperty('width')
    el.style.removeProperty('touch-action')
  }
}

export function setGokwikCheckoutOpen(open: boolean) {
  if (typeof document === 'undefined') return
  if (open) {
    document.documentElement.classList.add('gokwik-open')
    return
  }
  clearScrollLock()
}

export function isGokwikOverlayVisible() {
  if (typeof document === 'undefined') return false
  const nodes = document.querySelectorAll<HTMLElement>(
    'iframe, [id*="gokwik" i], [class*="gokwik" i], [class*="Gokwik"]'
  )
  for (const el of nodes) {
    const style = getComputedStyle(el)
    if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') continue
    const rect = el.getBoundingClientRect()
    if (rect.width > window.innerWidth * 0.55 && rect.height > window.innerHeight * 0.45) {
      return true
    }
  }
  return false
}

export type GokwikCheckoutPayload = {
  cartId?: string
  checkoutUrl?: string
}

declare global {
  interface Window {
    merchantInfo?: GokwikMerchantInfo
    triggerGokwikCustomCheckout?: () => void
    gokwikSdk?: {
      init?: () => void
      on?: (event: string, cb: (payload?: unknown) => void) => void
      close?: () => void
    }
    __gokwikShopifyCheckoutUrl?: string
  }
}

export async function launchGokwikCheckout(payload: GokwikCheckoutPayload): Promise<void> {
  if (payload.checkoutUrl) {
    window.location.href = payload.checkoutUrl
    return
  }
  throw new Error('Checkout is not available')
}
