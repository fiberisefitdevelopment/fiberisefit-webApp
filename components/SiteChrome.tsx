'use client'

import { Suspense, useEffect, useRef } from 'react'
import dynamic from 'next/dynamic'
import { usePathname } from 'next/navigation'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import IsolatedPurchaseHeader from '@/components/IsolatedPurchaseHeader'
import AuthIdleWarmup from '@/components/auth/AuthIdleWarmup'
import { isIsolatedPurchasePath } from '@/lib/isolated-purchase-routes'
import { isJuneTransformCampaignPath } from '@/lib/campaign-scope'
import { trackMetaEvent } from '@/lib/meta-pixel'
import { useCampaignStore } from '@/store/campaignStore'

const CartDrawer = dynamic(() => import('@/components/CartDrawer'), { ssr: false })
const ComboAppliedCelebration = dynamic(
  () => import('@/components/ComboAppliedCelebration'),
  { ssr: false }
)
const LoginDialog = dynamic(() => import('@/components/login/LoginDialog'), { ssr: false })
const WishlistSync = dynamic(() => import('@/components/wishlist/WishlistSync'), { ssr: false })
const WishlistDrawer = dynamic(() => import('@/components/wishlist/WishlistDrawer'), { ssr: false })

export default function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isIsolatedPurchase = isIsolatedPurchasePath(pathname)
  const hasTrackedInitialPageView = useRef(false)

  useEffect(() => {
    if (!hasTrackedInitialPageView.current) {
      hasTrackedInitialPageView.current = true
      return
    }
    trackMetaEvent('PageView')
  }, [pathname])

  useEffect(() => {
    if (isJuneTransformCampaignPath(pathname)) return
    const campaign = useCampaignStore.getState().activeCampaign
    if (campaign?.slug === 'june-transform') {
      useCampaignStore.getState().clearCampaign()
    }
  }, [pathname])

  useEffect(() => {
    const sticky =
      pathname === '/special-offer' || pathname.startsWith('/products/')
    document.documentElement.classList.toggle('has-mobile-sticky-cta', sticky)

    if (window.matchMedia('(min-width: 1024px)').matches) {
      return () => {
        document.documentElement.classList.remove('has-mobile-sticky-cta')
      }
    }

    const offset = sticky
      ? 'calc(5.5rem + env(safe-area-inset-bottom, 0px))'
      : 'calc(1.25rem + env(safe-area-inset-bottom, 0px))'
    const lift = () => {
      if (document.documentElement.classList.contains('gokwik-open')) return
      document.querySelectorAll<HTMLElement>('body *').forEach((el) => {
        if (el.closest('[id*="gokwik" i], [class*="gokwik" i]')) return
        const style = getComputedStyle(el)
        if (style.position !== 'fixed') return
        const width = el.offsetWidth
        const height = el.offsetHeight
        if (width < 48 || width > 96 || height < 48 || height > 96) return
        const right = parseFloat(style.right)
        if (Number.isNaN(right) || right > 40) return
        if (el.dataset.waLifted === '1') {
          el.style.setProperty('bottom', offset, 'important')
          return
        }
        const bottom = parseFloat(style.bottom)
        if (Number.isNaN(bottom) || bottom > 48) return
        el.dataset.waLifted = '1'
        el.style.setProperty('transition', 'none', 'important')
        el.style.setProperty('bottom', offset, 'important')
        el.style.setProperty('transform', 'translate3d(120%, 0, 0)', 'important')
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => {
            el.style.setProperty(
              'transition',
              'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)',
              'important'
            )
            el.style.setProperty('transform', 'translate3d(0, 0, 0)', 'important')
            window.setTimeout(() => {
              el.style.removeProperty('transform')
              el.style.removeProperty('transition')
            }, 600)
          })
        })
      })
    }

    lift()
    const timer = window.setInterval(lift, 1500)
    const observer = new MutationObserver(lift)
    observer.observe(document.body, { childList: true, subtree: true })
    return () => {
      window.clearInterval(timer)
      observer.disconnect()
      document.documentElement.classList.remove('has-mobile-sticky-cta')
    }
  }, [pathname, isIsolatedPurchase])

  return (
    <>
      <AuthIdleWarmup />
      {isIsolatedPurchase ? <IsolatedPurchaseHeader /> : <Header />}
      <main className="min-h-screen">{children}</main>
      {!isIsolatedPurchase && (
        <Footer
          mobileStickyClearance={
            pathname === '/special-offer' || pathname.startsWith('/products/')
          }
        />
      )}
      <ComboAppliedCelebration />
      <CartDrawer isolatedPurchase={isIsolatedPurchase} />
      <WishlistDrawer />
      <WishlistSync />
      <Suspense fallback={null}>
        <LoginDialog />
      </Suspense>
    </>
  )
}
