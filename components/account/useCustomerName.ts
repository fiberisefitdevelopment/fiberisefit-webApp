'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'

export function formatCustomerName(profile: {
  firstName?: string | null
  lastName?: string | null
  displayName?: string | null
}): string {
  const full = [profile.firstName, profile.lastName]
    .map((part) => (part || '').trim())
    .filter(Boolean)
    .join(' ')
  return full || (profile.displayName || '').trim()
}

export function useCustomerName() {
  const { getIdToken, user, isAuthenticated } = useAuth()
  const [name, setName] = useState(() => (user?.displayName || '').trim())
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    let cancelled = false
    async function load() {
      if (!isAuthenticated) {
        if (!cancelled) setLoaded(true)
        return
      }
      const token = await getIdToken()
      if (!token) {
        if (!cancelled) setLoaded(true)
        return
      }
      try {
        const res = await fetch('/api/user', {
          headers: { Authorization: `Bearer ${token}` },
        })
        if (!res.ok) return
        const data = await res.json()
        const fromProfile = formatCustomerName(data)
        if (!cancelled) setName(fromProfile || (user?.displayName || '').trim())
      } catch {
        /* keep fallback */
      } finally {
        if (!cancelled) setLoaded(true)
      }
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [getIdToken, isAuthenticated, user?.displayName])

  return { name, loaded }
}
