'use client'

import { useMemo } from 'react'
import { useOrders } from '@/hooks/useOrders'
import Link from 'next/link'

type AddressBlock = {
  name: string | null
  address1: string | null
  address2: string | null
  city: string | null
  province: string | null
  zip: string | null
  country: string | null
  phone: string | null
}

function addressKey(a: AddressBlock): string {
  const parts = [
    a.name,
    a.address1,
    a.address2,
    a.city,
    a.province,
    a.zip,
    a.country,
  ]
    .filter(Boolean)
    .map((s) => String(s).trim().toLowerCase())
  return parts.join('|')
}

function formatAddress(a: AddressBlock): string[] {
  const lines: string[] = []
  if (a.name) lines.push(a.name)
  if (a.address1) lines.push(a.address1)
  if (a.address2) lines.push(a.address2)
  const cityLine = [a.city, a.province, a.zip].filter(Boolean).join(', ')
  if (cityLine) lines.push(cityLine)
  if (a.country) lines.push(a.country)
  if (a.phone) lines.push(a.phone)
  return lines
}

export default function AccountAddressesPage() {
  const { rawOrders, loading, error } = useOrders()

  const addressesFromOrders = useMemo(() => {
    const byKey = new Map<
      string,
      {
        address: AddressBlock
        orders: { id: string; orderNumber: string }[]
        usedAs: ('billing' | 'shipping')[]
      }
    >()

    for (const order of rawOrders) {
      const orderEntry = { id: order.id, orderNumber: order.orderNumber || order.id }
      if (order.billingAddress) {
        const key = addressKey(order.billingAddress)
        const existing = byKey.get(key)
        if (existing) {
          if (!existing.orders.some((o) => o.id === order.id)) {
            existing.orders.push(orderEntry)
          }
          if (!existing.usedAs.includes('billing')) existing.usedAs.push('billing')
        } else {
          byKey.set(key, {
            address: order.billingAddress,
            orders: [orderEntry],
            usedAs: ['billing'],
          })
        }
      }
      if (order.shippingAddress) {
        const key = addressKey(order.shippingAddress)
        const existing = byKey.get(key)
        if (existing) {
          if (!existing.orders.some((o) => o.id === order.id)) {
            existing.orders.push(orderEntry)
          }
          if (!existing.usedAs.includes('shipping')) existing.usedAs.push('shipping')
        } else {
          byKey.set(key, {
            address: order.shippingAddress,
            orders: [orderEntry],
            usedAs: ['shipping'],
          })
        }
      }
    }

    return Array.from(byKey.values())
  }, [rawOrders])

  if (loading) {
    return (
      <div>
        <div className="mb-6 border-b border-[#EEEEEE] pb-4">
          <div className="h-7 w-36 animate-pulse rounded-md bg-[#EFEFEF]" />
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="h-40 animate-pulse rounded-xl bg-[#EFEFEF]" />
          <div className="h-40 animate-pulse rounded-xl bg-[#EFEFEF]" />
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div>
        <h2 className="text-[22px] font-semibold tracking-tight text-[#111111]">Addresses</h2>
        <p className="mt-3 text-sm text-red-600">{error}</p>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-6 border-b border-[#EEEEEE] pb-4">
        <h2 className="text-[22px] font-semibold tracking-tight text-[#111111]">Addresses</h2>
      </div>
      <p className="mb-8 max-w-lg text-sm text-[#7A7A7A]">
        Addresses used on your orders. You can reuse them at checkout.
      </p>

      {addressesFromOrders.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#D9D3C6] bg-white/60 px-6 py-12 text-sm text-[#6B6B6B]">
          No saved addresses yet. They will appear here after you place an order.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {addressesFromOrders.map(({ address, orders, usedAs }, idx) => (
            <div
              key={idx}
              className="rounded-3xl border border-[#E4E0D6] bg-white/90 p-5 shadow-[0_12px_40px_-32px_rgba(23,23,23,0.4)]"
            >
              <div className="mb-3 flex flex-wrap gap-2">
                {usedAs.map((u) => (
                  <span
                    key={u}
                    className="rounded-full bg-[#D7E4D4] px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-wide text-[#2F4A2E]"
                  >
                    {u}
                  </span>
                ))}
              </div>
              <address className="text-sm not-italic leading-relaxed text-[#4A4A4A]">
                {formatAddress(address).map((line, i) => (
                  <p key={i} className={i === 0 ? 'font-medium text-[#171717]' : ''}>
                    {line}
                  </p>
                ))}
              </address>
              <p className="mt-4 text-xs text-[#8A8A8A]">
                Used in order{orders.length > 1 ? 's' : ''}:{' '}
                {orders.map((o, i) => (
                  <span key={o.id}>
                    {i > 0 && ', '}
                    <Link
                      href={`/account/orders/${encodeURIComponent(o.id)}`}
                      className="text-[#4E624C] underline decoration-[#D7E4D4] underline-offset-2 hover:text-[#2F4A2E]"
                    >
                      #{o.orderNumber}
                    </Link>
                  </span>
                ))}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
