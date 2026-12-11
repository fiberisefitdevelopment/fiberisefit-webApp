'use client'

import { Package, RefreshCw, ShoppingBag, ShoppingCart, Tag, Truck } from 'lucide-react'
import { useMemo } from 'react'
import Link from 'next/link'
import { useOrders } from '@/hooks/useOrders'
import { AccountPulse } from '@/components/account/AccountChrome'
import { formatInr } from '@/lib/utils'

function formatDate(dateStr: string) {
  try {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  } catch {
    return dateStr
  }
}

function statusLabel(status: string, financialStatus: string) {
  if ((financialStatus || '').toUpperCase() === 'REFUNDED') return 'Refunded'
  const value = (status || '').toLowerCase()
  if (value === 'fulfilled' || value === 'delivered') return 'Delivered'
  if (value === 'cancelled' || value === 'voided') return 'Cancelled'
  return 'In progress'
}

export default function AccountHomePage() {
  const { rawOrders, loading } = useOrders()

  const stats = useMemo(() => {
    const sorted = [...rawOrders].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
    const latest = sorted[0] ?? null
    const totalSpent = rawOrders.reduce((sum, order) => sum + (order.totalAmount || 0), 0)
    const inProgress = rawOrders.filter((order) => {
      const financial = (order.financialStatus || '').toUpperCase()
      const fulfillment = (order.status || '').toLowerCase()
      if (financial === 'REFUNDED') return false
      return fulfillment !== 'fulfilled' && fulfillment !== 'delivered' && fulfillment !== 'cancelled'
    }).length
    return {
      orderCount: rawOrders.length,
      repeatOrders: Math.max(0, rawOrders.length - 1),
      totalSpent,
      inProgress,
      latest,
    }
  }, [rawOrders])

  const latestItem = stats.latest?.items?.[0]

  return (
    <div>
      {loading ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="rounded-xl border border-[#EBEBEB] p-5">
              <AccountPulse className="h-8 w-12" />
              <AccountPulse className="mt-2 h-4 w-28" />
            </div>
          ))}
        </div>
      ) : (
        <>
          <div className="grid overflow-hidden rounded-xl border border-[#EBEBEB] sm:grid-cols-2">
            <Link
              href="/account/orders"
              className="flex items-center justify-between p-5 hover:bg-[#FAFAFA]"
            >
              <div>
                <p className="text-[28px] font-semibold leading-none tracking-tight text-[#111111]">
                  {stats.orderCount}
                </p>
                <p className="mt-2 text-sm text-[#7A7A7A]">Total orders</p>
              </div>
              <ShoppingCart className="h-7 w-7 text-[#BDBDBD]" strokeWidth={1.25} />
            </Link>
            <div className="flex items-center justify-between border-t border-[#EBEBEB] p-5 sm:border-l sm:border-t-0">
              <div>
                <p className="text-[28px] font-semibold leading-none tracking-tight text-[#111111]">
                  {stats.repeatOrders}
                </p>
                <p className="mt-2 text-sm text-[#7A7A7A]">Repeat orders</p>
              </div>
              <RefreshCw className="h-7 w-7 text-[#BDBDBD]" strokeWidth={1.25} />
            </div>
            <div className="flex items-center justify-between border-t border-[#EBEBEB] p-5">
              <div>
                <p className="text-[28px] font-semibold leading-none tracking-tight text-[#111111]">
                  {stats.inProgress}
                </p>
                <p className="mt-2 text-sm text-[#7A7A7A]">Orders in progress</p>
              </div>
              <Truck className="h-7 w-7 text-[#BDBDBD]" strokeWidth={1.25} />
            </div>
            <div className="flex items-center justify-between border-t border-[#EBEBEB] p-5 sm:border-l">
              <div>
                <p className="text-[28px] font-semibold leading-none tracking-tight text-[#111111]">
                  ₹{formatInr(stats.totalSpent)}
                </p>
                <p className="mt-2 text-sm text-[#7A7A7A]">Total spent</p>
              </div>
              <Tag className="h-7 w-7 text-[#BDBDBD]" strokeWidth={1.25} />
            </div>
          </div>

          <div className="mt-5 rounded-xl border border-[#EBEBEB] p-5">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h3 className="text-sm font-semibold tracking-tight text-[#111111]">Recent purchase</h3>
              <Link href="/account/orders" className="text-xs font-medium text-[#6B6B6B] underline">
                View all orders
              </Link>
            </div>
            {stats.latest ? (
              <Link
                href={`/account/orders/${encodeURIComponent(stats.latest.id)}`}
                className="flex items-start justify-between gap-4 rounded-lg border border-[#EBEBEB] p-4 hover:bg-[#FAFAFA]"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#111111]">
                    {stats.latest.orderNumber}
                  </p>
                  <p className="mt-1 truncate text-sm text-[#6B6B6B]">
                    {latestItem?.title || 'FYBER order'}
                    {latestItem?.quantity ? ` · Qty ${latestItem.quantity}` : ''}
                  </p>
                  <p className="mt-1 text-xs text-[#8A8A8A]">
                    {formatDate(stats.latest.createdAt)} ·{' '}
                    {statusLabel(stats.latest.status, stats.latest.financialStatus)}
                  </p>
                </div>
                <p className="shrink-0 text-sm font-semibold text-[#111111]">
                  ₹{formatInr(stats.latest.totalAmount || 0)}
                </p>
              </Link>
            ) : (
              <div className="rounded-lg border border-dashed border-[#E4E4E4] px-4 py-6 text-center">
                <Package className="mx-auto h-8 w-8 text-[#C8C8C8]" strokeWidth={1.3} />
                <p className="mt-2 text-sm text-[#6B6B6B]">No purchases yet.</p>
                <Link
                  href="/special-offer"
                  className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[#1F5C3F]"
                >
                  Shop FYBER
                  <ShoppingBag className="h-4 w-4" />
                </Link>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
