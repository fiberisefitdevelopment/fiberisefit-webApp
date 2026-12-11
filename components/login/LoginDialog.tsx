'use client'

import { useEffect, useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { X } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { useLoginDialog } from '@/contexts/LoginDialogContext'
import { requestWhatsAppOtp, signInWithWhatsAppOtp } from '@/lib/whatsapp-login'

const SLIDES = [
  {
    src: '/login/smarter-wellness.webp',
    alt: 'FYBER sachets with Fiberise wellness',
    fit: 'cover',
    position: 'max-lg:object-[82%_center] lg:object-[22%_center]',
    overlay: false,
  },
  {
    src: '/login/lifestyle-move.jpg',
    alt: 'Fiberise daily movement ritual',
    fit: 'cover',
    position: 'max-lg:object-[center_28%] lg:object-[center_18%]',
    overlay: true,
    kicker: 'Fiberise',
    title: 'A lighter way to feel in control.',
    body: 'Quiet cravings, stay consistent, and keep the ritual simple.',
  },
] as const

export default function LoginDialog() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const { isAuthenticated, loading: authLoading } = useAuth()
  const { isOpen, nextPath, intent, openLogin, closeLogin } = useLoginDialog()
  const isWishlistGuest = intent === 'wishlist'

  const [slide, setSlide] = useState(0)
  const [step, setStep] = useState<'phone' | 'otp'>('phone')
  const [phoneDigits, setPhoneDigits] = useState('')
  const [otp, setOtp] = useState('')
  const [loading, setLoading] = useState<'whatsapp' | 'verify' | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [resendIn, setResendIn] = useState(0)
  const [otpNote, setOtpNote] = useState<string | null>(null)

  const loginQuery = searchParams.get('login')
  const nextQuery = searchParams.get('next')

  useEffect(() => {
    if (loginQuery !== '1') return
    openLogin(nextQuery || '/account')
    const params = new URLSearchParams(searchParams.toString())
    params.delete('login')
    params.delete('next')
    const query = params.toString()
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false })
  }, [loginQuery, nextQuery, openLogin, pathname, router, searchParams])

  useEffect(() => {
    if (!isOpen) return
    setSlide(0)
    setStep('phone')
    setPhoneDigits('')
    setOtp('')
    setLoading(null)
    setError(null)
    setResendIn(0)
    setOtpNote(null)
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeLogin()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [isOpen, closeLogin])

  useEffect(() => {
    if (!isOpen) return
    const desktop = window.matchMedia('(min-width: 1024px)')
    if (!desktop.matches) return
    const timer = window.setInterval(() => {
      setSlide((current) => (current + 1) % SLIDES.length)
    }, 4500)
    return () => window.clearInterval(timer)
  }, [isOpen])

  useEffect(() => {
    if (!isOpen || step !== 'otp' || resendIn <= 0) return
    const timer = window.setInterval(() => {
      setResendIn((current) => (current <= 1 ? 0 : current - 1))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [isOpen, step, resendIn])

  useEffect(() => {
    if (isOpen && !authLoading && isAuthenticated) {
      closeLogin()
      if (nextPath && pathname !== nextPath) router.replace(nextPath)
    }
  }, [authLoading, closeLogin, isAuthenticated, isOpen, nextPath, pathname, router])

  const handleWhatsAppSubmit = async () => {
    setError(null)
    setLoading('whatsapp')
    try {
      if (phoneDigits.length !== 10) {
        throw new Error('Please enter a valid 10-digit mobile number.')
      }
      const result = await requestWhatsAppOtp(phoneDigits)
      setResendIn(result.expiresIn)
      setOtpNote(
        result.alreadySent
          ? 'A code is already on WhatsApp. Enter that code. A new one is not sent until it expires.'
          : null
      )
      setStep('otp')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send the WhatsApp code.')
    } finally {
      setLoading(null)
    }
  }

  const handleOTPSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError(null)
    setLoading('verify')
    try {
      const idToken = await signInWithWhatsAppOtp(phoneDigits, otp)
      const res = await fetch('/api/user', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${idToken}`,
          'Content-Type': 'application/json',
        },
      })
      if (!res.ok) {
        throw new Error('Something went wrong. Please try again.')
      }
      closeLogin()
      if (nextPath && pathname !== nextPath) router.replace(nextPath)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid OTP. Please check and try again.')
    } finally {
      setLoading(null)
    }
  }

  if (!isOpen) return null

  const busy = loading !== null
  const current = SLIDES[slide]
  const phoneReady = phoneDigits.length === 10 && !busy
  const phoneDisplay =
    phoneDigits.length > 5 ? `${phoneDigits.slice(0, 5)} ${phoneDigits.slice(5)}` : phoneDigits

  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center p-0 sm:items-center sm:p-6">
      <button
        type="button"
        aria-label="Close login"
        className="absolute inset-0 bg-[#0F1C21]/45 backdrop-blur-[6px]"
        onClick={closeLogin}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="login-dialog-title"
        className="relative flex max-h-[88dvh] w-full max-w-[920px] flex-col overflow-hidden rounded-t-[28px] bg-white shadow-[0_32px_90px_rgba(15,28,33,0.22)] sm:max-h-[90dvh] sm:rounded-[28px] lg:flex-row"
      >
        <div className="relative hidden shrink-0 overflow-hidden bg-[#0F1C21] lg:block lg:min-h-[560px] lg:w-[50%]">
          {SLIDES.map((item, index) => (
            <div
              key={item.src}
              className={`absolute inset-0 transition-opacity duration-700 ${
                index === slide ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <Image
                src={item.src}
                alt={item.alt}
                fill
                priority={index === 0}
                sizes="(min-width: 1024px) 460px, 100vw"
                className={`object-cover ${item.position}`}
              />
            </div>
          ))}
          {current.overlay && (
            <div className="absolute inset-0 bg-gradient-to-t from-[#0F1C21]/75 via-[#0F1C21]/10 to-transparent" />
          )}
          <div className="relative z-10 flex h-full flex-col justify-end p-8">
            {current.overlay && 'title' in current && (
              <>
                <p className="mb-1.5 text-[10px] font-medium uppercase tracking-[0.28em] text-[#E8C36A]">
                  {current.kicker}
                </p>
                <h2 className="max-w-sm font-sans text-[1.6rem] font-medium leading-snug tracking-tight text-white">
                  {current.title}
                </h2>
                <p className="mt-2 max-w-xs text-[13px] leading-relaxed text-white/80">
                  {current.body}
                </p>
              </>
            )}
            <div className={`${current.overlay ? 'mt-5' : ''} flex items-center gap-1.5`}>
              {SLIDES.map((item, index) => (
                <button
                  key={item.src}
                  type="button"
                  aria-label={`Show slide ${index + 1}`}
                  onClick={() => setSlide(index)}
                  className={`h-1 rounded-full transition-all ${
                    index === slide ? 'w-6 bg-white' : 'w-1.5 bg-white/40 hover:bg-white/70'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="relative flex min-h-0 flex-1 flex-col overflow-y-auto bg-[#FBFBFA] px-5 pb-8 pt-4 font-sans sm:px-10 sm:pb-9 sm:pt-5 lg:w-[50%] lg:px-12 lg:pb-10">
          <div className="mb-5 flex items-center justify-between">
            <Image
              src="/fiberisefit dark logo.png"
              alt="Fiberise Fit"
              width={118}
              height={30}
              className="h-6 w-auto object-contain object-left sm:h-7"
              priority
            />
            <button
              type="button"
              onClick={closeLogin}
              className="flex h-9 w-9 items-center justify-center rounded-full text-[#6B6762] transition-colors hover:bg-[#EFECE6] hover:text-[#0F1C21]"
              aria-label="Close"
            >
              <X className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>

          <p className="mb-1.5 text-[11px] font-medium uppercase tracking-[0.22em] text-[#366F55]">
            {isWishlistGuest ? 'Saved to wishlist' : 'Welcome'}
          </p>
          <h1
            id="login-dialog-title"
            className="font-sans text-[1.45rem] font-semibold leading-[1.15] tracking-tight text-[#0F1C21] sm:text-[1.85rem]"
          >
            {isWishlistGuest ? 'Seems like you’re a guest' : 'Let’s begin'}
          </h1>
          <p className="mt-1.5 max-w-[22rem] text-[13px] leading-relaxed text-[#8A8680] sm:mt-2 sm:text-[14px]">
            {isWishlistGuest
              ? 'For exciting discounts, log in with your number. We’ll keep this wishlist on your account too.'
              : 'Enter your mobile number. We’ll send a code on WhatsApp.'}
          </p>

          {error && (
            <div className="mt-5 rounded-xl bg-[#FDECEC] px-3.5 py-2.5 text-[13px] text-[#B42318]">
              {error}
            </div>
          )}

          {step === 'phone' ? (
            <form
              className="mt-5 flex min-h-0 flex-1 flex-col sm:mt-8"
              onSubmit={(event) => {
                event.preventDefault()
                void handleWhatsAppSubmit()
              }}
            >
              <label
                htmlFor="dialog-login-phone"
                className="mb-2.5 block text-[11px] font-medium uppercase tracking-[0.16em] text-[#6B6762]"
              >
                Mobile number
              </label>
              <div className="flex h-14 items-center overflow-hidden rounded-2xl border border-[#E6E1D8] bg-white transition-[border-color,box-shadow] focus-within:border-[#366F55] focus-within:shadow-[0_0_0_4px_rgba(54,111,85,0.12)]">
                <span className="flex h-full items-center gap-1.5 border-r border-[#E6E1D8] px-4 text-[14px] font-medium text-[#0F1C21]">
                  <span aria-hidden>🇮🇳</span>
                  +91
                </span>
                <input
                  id="dialog-login-phone"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  autoFocus
                  value={phoneDisplay}
                  onChange={(event) => setPhoneDigits(event.target.value.replace(/\D/g, '').slice(-10))}
                  placeholder="98765 43210"
                  className="h-full w-full bg-transparent px-4 text-[15px] text-[#0F1C21] outline-none placeholder:text-[#B4AEA6]"
                />
              </div>

              <button
                type="submit"
                disabled={!phoneReady}
                className="mt-7 h-12 w-full rounded-2xl bg-[#0F1C21] text-[13px] font-semibold tracking-[0.12em] text-white transition-colors hover:bg-[#1A2C33] disabled:cursor-not-allowed disabled:bg-[#0F1C21]/35"
              >
                {loading === 'whatsapp' ? 'Sending code…' : 'Continue'}
              </button>
              <p className="mt-3 text-center text-[12px] text-[#9A958C]">Code sent via WhatsApp</p>
            </form>
          ) : (
            <form onSubmit={handleOTPSubmit} className="mt-5 flex min-h-0 flex-1 flex-col sm:mt-8">
              <div className="mb-6 flex items-start justify-between gap-3">
                <p className="text-[14px] leading-relaxed text-[#6B6762]">
                  {otpNote || `Code sent to +91 ${phoneDisplay}`}
                </p>
                <button
                  type="button"
                  className="shrink-0 text-[12px] font-semibold text-[#366F55]"
                  onClick={() => {
                    setStep('phone')
                    setOtp('')
                    setError(null)
                  }}
                >
                  Edit
                </button>
              </div>
              <label htmlFor="dialog-login-otp" className="mb-2.5 block text-[11px] font-medium uppercase tracking-[0.16em] text-[#6B6762]">
                One-time code
              </label>
              <input
                id="dialog-login-otp"
                type="text"
                inputMode="numeric"
                autoFocus
                value={otp}
                onChange={(event) => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="••••••"
                maxLength={6}
                className="h-14 w-full rounded-2xl border border-[#E6E1D8] bg-white px-4 text-center text-[22px] font-medium tracking-[0.55em] text-[#0F1C21] outline-none transition-[border-color,box-shadow] placeholder:tracking-[0.55em] placeholder:text-[#D4CFC6] focus:border-[#366F55] focus:shadow-[0_0_0_4px_rgba(54,111,85,0.12)]"
              />
              <div className="mt-3 text-[12px] text-[#9A958C]">
                {resendIn > 0 ? (
                  <span>
                    Resend in {Math.floor(resendIn / 60)}:{String(resendIn % 60).padStart(2, '0')}
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleWhatsAppSubmit()}
                    className="font-semibold text-[#366F55]"
                  >
                    Resend code
                  </button>
                )}
              </div>
              <button
                type="submit"
                disabled={busy || otp.length !== 6}
                className="mt-7 h-12 w-full rounded-2xl bg-[#0F1C21] text-[13px] font-semibold tracking-[0.12em] text-white transition-colors hover:bg-[#1A2C33] disabled:cursor-not-allowed disabled:bg-[#0F1C21]/35"
              >
                {loading === 'verify' ? 'Verifying…' : 'Verify'}
              </button>
            </form>
          )}

          <p className="mt-auto pt-6 text-[11px] leading-relaxed text-[#9A958C] sm:pt-10">
            By continuing, you agree to our{' '}
            <Link href="/policies/terms" className="text-[#366F55] underline decoration-[#366F55]/30 underline-offset-2" onClick={closeLogin}>
              Terms of Service
            </Link>{' '}
            and{' '}
            <Link
              href="/policies/privacy-policy"
              className="text-[#366F55] underline decoration-[#366F55]/30 underline-offset-2"
              onClick={closeLogin}
            >
              Privacy Policy
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  )
}
