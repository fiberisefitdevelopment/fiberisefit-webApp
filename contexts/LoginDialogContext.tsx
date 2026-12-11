'use client'

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

export type LoginIntent = 'default' | 'wishlist'

type LoginDialogContextValue = {
  isOpen: boolean
  nextPath: string
  intent: LoginIntent
  openLogin: (nextPath?: string, intent?: LoginIntent) => void
  closeLogin: () => void
}

const LoginDialogContext = createContext<LoginDialogContextValue | undefined>(undefined)

export function LoginDialogProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false)
  const [nextPath, setNextPath] = useState('/account')
  const [intent, setIntent] = useState<LoginIntent>('default')

  const openLogin = useCallback((next?: string, nextIntent: LoginIntent = 'default') => {
    setIntent(nextIntent)
    setNextPath(
      next || (nextIntent === 'wishlist' ? '' : '/account')
    )
    setIsOpen(true)
  }, [])

  const closeLogin = useCallback(() => {
    setIsOpen(false)
    setIntent('default')
  }, [])

  const value = useMemo(
    () => ({ isOpen, nextPath, intent, openLogin, closeLogin }),
    [isOpen, nextPath, intent, openLogin, closeLogin]
  )

  return <LoginDialogContext.Provider value={value}>{children}</LoginDialogContext.Provider>
}

export function useLoginDialog() {
  const context = useContext(LoginDialogContext)
  if (!context) {
    throw new Error('useLoginDialog must be used within LoginDialogProvider')
  }
  return context
}
