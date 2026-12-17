'use client'

import { useEffect } from 'react'
import Script from 'next/script'
import { useCartStore } from '@/store/cartStore'
import { isGokwikOverlayVisible, setGokwikCheckoutOpen } from '@/lib/gokwik'
import { trackAddPaymentInfoFromGokwik, trackPurchaseFromGokwik } from '@/lib/meta-pixel'

const GOKWIK_MID = process.env.NEXT_PUBLIC_GOKWIK_MID || ''
const GOKWIK_ENV = process.env.NEXT_PUBLIC_GOKWIK_ENV || 'production'
const GOKWIK_STORE_ID = process.env.NEXT_PUBLIC_GOKWIK_STORE_ID || '95936807187'
const FB_PIXEL = process.env.NEXT_PUBLIC_META_PIXEL_ID || '907008275541276'

function redirectToShopify(url?: string) {
  const nextUrl = url || window.__gokwikShopifyCheckoutUrl
  if (nextUrl) window.location.href = nextUrl
}

function gokwikEventPayload(data: unknown): { event?: string; event_data?: Record<string, unknown> } | null {
  if (!data || typeof data !== 'object') return null
  const raw = data as {
    type?: string
    event?: string
    event_data?: Record<string, unknown>
    customData?: { event?: string; event_data?: Record<string, unknown> }
  }
  if (raw.type === 'gokwik_events') {
    return raw.customData || (raw.event ? { event: raw.event, event_data: raw.event_data } : null)
  }
  if (raw.customData?.event) return raw.customData
  if (raw.event) return { event: raw.event, event_data: raw.event_data }
  return null
}

export default function GokwikCheckout() {
  useEffect(() => {
    setGokwikCheckoutOpen(false)
    if (!useCartStore.getState().isOpen) {
      document.body.style.removeProperty('overflow')
    }

    if (!GOKWIK_MID) return

    window.merchantInfo = {
      mid: GOKWIK_MID,
      environment: GOKWIK_ENV,
      type: 'merchantInfo',
      storeId: GOKWIK_STORE_ID,
      fbPixel: FB_PIXEL,
    }

    const unlock = () => setGokwikCheckoutOpen(false)

    const onMessage = (event: MessageEvent) => {
      const data = event.data
      if (!data || typeof data !== 'object') return
      const eventName = String(
        (data as { event?: string; type?: string }).event ||
          (data as { type?: string }).type ||
          ''
      )
      if (data.type === 'shopifyRedirect') {
        unlock()
        redirectToShopify(typeof data.url === 'string' ? data.url : undefined)
        return
      }
      const gokwikEvent = gokwikEventPayload(data)
      const resolvedEvent = gokwikEvent?.event || eventName
      const eventData = gokwikEvent?.event_data || (data as { event_data?: Record<string, unknown> }).event_data
      if (resolvedEvent === 'Payment_Method_Selected_GK' || resolvedEvent === 'Payment_Step_Reached_GK') {
        trackAddPaymentInfoFromGokwik(eventData)
      }
      if (resolvedEvent === 'Order_Placed_GK') {
        trackPurchaseFromGokwik(eventData)
        useCartStore.getState().clearCart()
        unlock()
        return
      }
      if (/close|closed|dismiss|back/i.test(eventName)) {
        unlock()
      }
    }

    let sawOverlay = false
    const watchOverlay = () => {
      const visible = isGokwikOverlayVisible()
      if (visible) {
        sawOverlay = true
        return
      }
      if (sawOverlay) {
        sawOverlay = false
        unlock()
      }
    }

    const overlayTimer = window.setInterval(watchOverlay, 400)
    const observer = new MutationObserver(watchOverlay)
    observer.observe(document.body, { childList: true, subtree: true, attributes: true })

    const unlockIfClosed = () => {
      if (!isGokwikOverlayVisible()) unlock()
    }

    window.addEventListener('message', onMessage)
    window.addEventListener('popstate', unlockIfClosed)
    window.addEventListener('pageshow', unlockIfClosed)
    return () => {
      window.clearInterval(overlayTimer)
      observer.disconnect()
      window.removeEventListener('message', onMessage)
      window.removeEventListener('popstate', unlockIfClosed)
      window.removeEventListener('pageshow', unlockIfClosed)
      unlock()
    }
  }, [])

  if (!GOKWIK_MID) return null

  return (
    <>
      <Script id="gokwik-merchant-info" strategy="afterInteractive">
        {`window.merchantInfo=window.merchantInfo||{mid:${JSON.stringify(GOKWIK_MID)},environment:${JSON.stringify(GOKWIK_ENV)},type:"merchantInfo",storeId:${JSON.stringify(GOKWIK_STORE_ID)},fbPixel:${JSON.stringify(FB_PIXEL)}};`}
      </Script>
      <Script
        id="gokwik-sdk"
        src="https://pdp.gokwik.co/merchant-integration/build/merchant.integration.js?v4"
        strategy="afterInteractive"
        onLoad={() => {
          if (window.gokwikSdk?.init) {
            window.gokwikSdk.init()
          }
          window.gokwikSdk?.on?.('order-complete', (payload) => {
            const gokwikEvent = gokwikEventPayload(payload)
            trackPurchaseFromGokwik(
              gokwikEvent?.event_data ||
                (payload && typeof payload === 'object'
                  ? (payload as { event_data?: Record<string, unknown> }).event_data
                  : undefined)
            )
            useCartStore.getState().clearCart()
            setGokwikCheckoutOpen(false)
          })
          window.gokwikSdk?.on?.('checkout-close', () => {
            setGokwikCheckoutOpen(false)
          })
          window.gokwikSdk?.on?.('close', () => {
            setGokwikCheckoutOpen(false)
          })
        }}
        onError={() => {
          console.error('GoKwik SDK failed to load.')
        }}
      />
    </>
  )
}
