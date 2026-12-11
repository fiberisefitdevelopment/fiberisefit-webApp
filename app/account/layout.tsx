'use client'

import { useEffect, useRef } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { LogOut } from 'lucide-react'
import { signOut } from 'firebase/auth'
import { auth } from '@/lib/firebase/config'
import { useAuth } from '@/contexts/AuthContext'
import { useLoginDialog } from '@/contexts/LoginDialogContext'
import { AccountSidebar } from '@/components/account/AccountSidebar'
import { AccountDashboardSkeleton } from '@/components/account/AccountChrome'
import { useCustomerName } from '@/components/account/useCustomerName'

const PUBLIC_PATHS = ['/account/login', '/account/register']

export default function AccountLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const pathname = usePathname()
  const { isAuthenticated, loading, initializeAuth } = useAuth()
  const { name: customerName } = useCustomerName()
  const { isOpen, openLogin } = useLoginDialog()
  const askedForLogin = useRef(false)
  const isPublic = PUBLIC_PATHS.some((p) => pathname.startsWith(p))

  useEffect(() => {
    void initializeAuth()
  }, [initializeAuth])

  useEffect(() => {
    if (isPublic || loading) return
    if (isAuthenticated) {
      askedForLogin.current = false
      return
    }
    if (!askedForLogin.current) {
      askedForLogin.current = true
      openLogin(pathname)
      return
    }
    if (!isOpen) router.replace('/')
  }, [isAuthenticated, isOpen, isPublic, loading, openLogin, pathname, router])

  if (isPublic) return <>{children}</>

  const isInvoice = /\/account\/orders\/[^/]+\/invoice/.test(pathname)

  if (loading || !isAuthenticated) {
    return <AccountDashboardSkeleton />
  }

  if (isInvoice) return <>{children}</>

  return (
    <div className="min-h-screen bg-white pb-20 pt-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-[28px] font-semibold tracking-tight text-[#111111] sm:text-[32px]">
              My Account
            </h1>
            <p className="mt-1 text-base text-[#6B6B6B]">
              {customerName ? `Hi, ${customerName}` : 'Hi'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              void signOut(auth).then(() => router.push('/')).catch((error) => console.error(error))
            }}
            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[#E4E4E4] px-3.5 py-2 text-sm font-medium text-[#111111] hover:bg-[#FAFAFA]"
          >
            <LogOut className="h-4 w-4" strokeWidth={1.7} />
            Logout
          </button>
        </div>
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
          <AccountSidebar customerName={customerName} />
          <div className="min-w-0 flex-1 rounded-xl border border-[#EBEBEB] bg-white p-5 sm:p-8">
            {children}
          </div>
        </div>
      </div>
    </div>
  )
}
