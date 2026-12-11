'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { useLoginDialog } from '@/contexts/LoginDialogContext'

export default function AccountLoginPage() {
  const router = useRouter()
  const { isAuthenticated, loading } = useAuth()
  const { openLogin } = useLoginDialog()

  useEffect(() => {
    if (loading) return
    if (isAuthenticated) {
      router.replace('/account')
      return
    }
    openLogin('/account')
    router.replace('/')
  }, [isAuthenticated, loading, openLogin, router])

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F3EFE8] pt-28">
      <p className="text-sm text-[#8A8680]">Opening login…</p>
    </div>
  )
}
