'use client'

import { useMemo } from 'react'

const iconClass = 'w-9 h-6 object-contain flex-shrink-0'

/** UPI (India) - green logo style, shown first */
function UpiIcon({ className = iconClass }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 48 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="UPI">
      <rect width="48" height="32" rx="5" fill="#0F8558" />
      <text x="24" y="21.5" textAnchor="middle" fill="white" fontSize="14" fontWeight="bold" fontFamily="Arial, sans-serif">UPI</text>
    </svg>
  )
}

/** Visa - navy wordmark */
function VisaIcon({ className = iconClass }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 48 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Visa">
      <rect width="48" height="32" rx="5" fill="#1A1F71" />
      <text x="24" y="21.5" textAnchor="middle" fill="white" fontSize="13" fontWeight="bold" fontFamily="Arial, sans-serif">VISA</text>
    </svg>
  )
}

/** Mastercard - overlapping red and orange circles on a card */
function MastercardIcon({ className = iconClass }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 48 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Mastercard">
      <rect width="48" height="32" rx="5" fill="white" stroke="#E4E4E4" />
      <circle cx="18.5" cy="16" r="8" fill="#EB001B" />
      <circle cx="29.5" cy="16" r="8" fill="#F79E1B" />
      <path d="M24 10.7a8 8 0 0 1 0 10.6 8 8 0 0 1 0-10.6z" fill="#FF5F00" />
    </svg>
  )
}

/** Diners Club - blue wordmark on a card */
function DinersIcon({ className = iconClass }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 48 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Diners Club">
      <rect width="48" height="32" rx="5" fill="#0079BE" />
      <text x="24" y="20.5" textAnchor="middle" fill="white" fontSize="8" fontWeight="bold" fontFamily="Arial, sans-serif">DINERS</text>
    </svg>
  )
}

/** Amex - blue wordmark */
function AmexIcon({ className = iconClass }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 48 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="American Express">
      <rect width="48" height="32" rx="5" fill="#006FCF" />
      <text x="24" y="21.5" textAnchor="middle" fill="white" fontSize="11" fontWeight="bold" fontFamily="Arial, sans-serif">AMEX</text>
    </svg>
  )
}

const icons = {
  upi: UpiIcon,
  visa: VisaIcon,
  mc: MastercardIcon,
  amex: AmexIcon,
  diners: DinersIcon,
} as const

export type PaymentIconKey = keyof typeof icons

export interface PaymentIconsProps {
  /** Order: UPI first, then card marks. Default: upi, visa, mc, amex, diners */
  order?: PaymentIconKey[]
  /** Optional class for the container */
  className?: string
  /** Optional class for each icon */
  iconClassName?: string
}

const defaultOrder: PaymentIconKey[] = ['upi', 'visa', 'mc', 'amex', 'diners']

export function PaymentIcons({ order = defaultOrder, className = '', iconClassName }: PaymentIconsProps) {
  const list = useMemo(() => order.filter((k) => k in icons), [order])
  return (
    <div className={`flex items-center gap-2 flex-wrap ${className}`.trim()}>
      {list.map((key) => {
        const Icon = icons[key]
        return <Icon key={key} className={iconClassName ?? iconClass} />
      })}
    </div>
  )
}

export default PaymentIcons
