'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { useOrders } from '@/hooks/useOrders'
import { ArrowRight, Package, Search } from 'lucide-react'
import { DateRangePicker } from '@/components/account/DateRangePicker'
import { AccountPulse, AccountSectionTitle } from '@/components/account/AccountChrome'

const PAGE_SIZE = 4

type StatusFilter = 'all' | 'unfulfilled' | 'fulfilled' | 'refunded'
type SortKey = 'newest' | 'oldest' | 'amount-desc' | 'amount-asc'

export default function AccountOrdersPage() {
  const router = useRouter()
  const { rawOrders, loading, error } = useOrders()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [sortKey, setSortKey] = useState<SortKey>('newest')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')

  useEffect(() => {
    if (error === 'Not authenticated') {
      router.push('/account/login')
    }
  }, [error, router])

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase()
    const from = fromDate ? new Date(`${fromDate}T00:00:00`) : null
    const to = toDate
      ? new Date(`${toDate}T23:59:59`)
      : fromDate
        ? new Date(`${fromDate}T23:59:59`)
        : null

    const next = rawOrders.filter((order) => {
      if (q) {
        const haystack = [
          order.orderNumber,
          order.id,
          ...(order.items || []).map((item) => item.title),
        ]
          .join(' ')
          .toLowerCase()
        if (!haystack.includes(q)) return false
      }

      const fulfillment = (order.status || '').toLowerCase()
      const refunded = (order.financialStatus || '').toUpperCase() === 'REFUNDED'
      if (statusFilter === 'refunded' && !refunded) return false
      if (statusFilter === 'fulfilled' && fulfillment !== 'fulfilled' && fulfillment !== 'delivered') return false
      if (statusFilter === 'unfulfilled' && (refunded || fulfillment === 'fulfilled' || fulfillment === 'delivered')) return false

      if (from || to) {
        const created = new Date(order.createdAt)
        if (Number.isNaN(created.getTime())) return false
        if (from && created < from) return false
        if (to && created > to) return false
      }

      return true
    })

    next.sort((a, b) => {
      if (sortKey === 'oldest') return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      if (sortKey === 'amount-desc') return (b.totalAmount || 0) - (a.totalAmount || 0)
      if (sortKey === 'amount-asc') return (a.totalAmount || 0) - (b.totalAmount || 0)
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    })

    return next
  }, [rawOrders, search, statusFilter, sortKey, fromDate, toDate])

  useEffect(() => {
    setPage(1)
  }, [search, statusFilter, sortKey, fromDate, toDate])

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / PAGE_SIZE))
  const start = (page - 1) * PAGE_SIZE
  const paginatedOrders = filteredOrders.slice(start, start + PAGE_SIZE)
  const canNext = page < totalPages
  const canPrev = page > 1
  const hasFilters = Boolean(search || statusFilter !== 'all' || fromDate || toDate || sortKey !== 'newest')

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  const formatStatus = (status: string) => {
    const s = (status || '').toLowerCase()
    if (s === 'fulfilled' || s === 'delivered') return 'Completed'
    if (s === 'refunded') return 'Refunded'
    if (s === 'failed' || s === 'voided') return 'Failed'
    return status || 'Pending'
  }

  const isRefunded = (order: { financialStatus?: string }) =>
    (order.financialStatus || '').toUpperCase() === 'REFUNDED'

  const statusClass = (order: { financialStatus?: string; status?: string }) => {
    if (isRefunded(order)) return 'bg-[#F8EEEA] text-[#8A5A4A]'
    const s = (order.status || '').toLowerCase()
    if (s === 'fulfilled' || s === 'delivered') return 'bg-[#D7E4D4] text-[#2F4A2E]'
    return 'bg-[#F4F0E8] text-[#5C5C5C]'
  }

  if (error && error !== 'Not authenticated') {
    return (
      <div>
        <AccountSectionTitle>My orders</AccountSectionTitle>
        <p className="text-sm text-red-600">{error}</p>
      </div>
    )
  }

  return (
    <div>
      <AccountSectionTitle
        action={
          !loading && rawOrders.length > 0 ? (
            <p className="text-sm text-[#7A7A7A]">
              {filteredOrders.length} of {rawOrders.length} order{rawOrders.length === 1 ? '' : 's'}
            </p>
          ) : null
        }
      >
        My orders
      </AccountSectionTitle>

      {rawOrders.length > 0 ? (
        <div className="space-y-3 rounded-2xl border border-[#E4E0D6] bg-white/80 p-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A8A8A]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search order number or product"
              className="w-full rounded-xl border border-[#E4E0D6] bg-[#FAF8F3] py-2 pl-9 pr-3 text-sm text-[#171717] outline-none focus:border-[#4E624C]"
            />
          </div>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              className="rounded-xl border border-[#E4E0D6] bg-[#FAF8F3] px-3 py-2 text-sm text-[#171717] outline-none focus:border-[#4E624C]"
            >
              <option value="all">All statuses</option>
              <option value="unfulfilled">Unfulfilled</option>
              <option value="fulfilled">Completed</option>
              <option value="refunded">Refunded</option>
            </select>
            <select
              value={sortKey}
              onChange={(e) => setSortKey(e.target.value as SortKey)}
              className="rounded-xl border border-[#E4E0D6] bg-[#FAF8F3] px-3 py-2 text-sm text-[#171717] outline-none focus:border-[#4E624C]"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="amount-desc">Amount: high to low</option>
              <option value="amount-asc">Amount: low to high</option>
            </select>
            <DateRangePicker
              fromDate={fromDate}
              toDate={toDate}
              onChange={({ from, to }) => {
                setFromDate(from)
                setToDate(to)
              }}
            />
          </div>
          {hasFilters ? (
            <button
              type="button"
              onClick={() => {
                setSearch('')
                setStatusFilter('all')
                setSortKey('newest')
                setFromDate('')
                setToDate('')
              }}
              className="text-xs font-medium text-[#4E624C] hover:underline"
            >
              Clear filters
            </button>
          ) : null}
        </div>
      ) : null}

      {loading && rawOrders.length === 0 ? (
        <div className="space-y-4 pt-2">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-4">
              <AccountPulse className="h-14 w-14 shrink-0 rounded-lg" />
              <div className="min-w-0 flex-1">
                <AccountPulse className="h-4 w-40" />
                <AccountPulse className="mt-2 h-3 w-56" />
              </div>
              <AccountPulse className="hidden h-4 w-16 sm:block" />
            </div>
          ))}
        </div>
      ) : rawOrders.length === 0 ? (
        <div className="flex min-h-[340px] flex-col items-center justify-center px-4 text-center">
          <p className="text-sm text-[#6B6B6B]">No order has been placed yet.</p>
          <Link
            href="/#products"
            className="mt-5 inline-flex items-center rounded-md bg-[#111111] px-5 py-2.5 text-sm font-medium text-white hover:bg-black"
          >
            Browse products
          </Link>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#D9D3C6] bg-white/60 px-6 py-12 text-center">
          <p className="font-serif text-2xl text-[#171717]">No matching orders</p>
          <p className="mx-auto mt-2 max-w-sm text-sm text-[#6B6B6B]">
            Try another search, status, or date range.
          </p>
        </div>
      ) : (
        <>
          <div className="space-y-2">
            {paginatedOrders.map((order) => {
              const refunded = isRefunded(order)
              const itemCount = order.items?.reduce((n, i) => n + (i.quantity || 0), 0) || 0
              const preview = order.items?.[0]
              return (
                <Link
                  key={order.id}
                  href={`/account/orders/${encodeURIComponent(order.id)}`}
                  className="group flex items-center gap-3 rounded-2xl border border-[#E4E0D6] bg-white px-3 py-2.5 transition-colors hover:border-[#4E624C]/40 hover:bg-[#FAF8F3]"
                >
                  <div className="relative h-12 w-12 flex-shrink-0 overflow-hidden rounded-xl bg-[#F4F0E8]">
                    {preview?.image ? (
                      <Image src={preview.image} alt="" fill className="object-cover" sizes="48px" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[#4E624C]">
                        <Package className="h-4 w-4" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-semibold text-[#171717]">
                        Order #{order.orderNumber?.replace(/^#/, '') || order.id}
                      </p>
                      <span className={`hidden shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide sm:inline-flex ${statusClass(order)}`}>
                        {refunded ? 'Refunded' : formatStatus(order.status)}
                      </span>
                    </div>
                    <p className="truncate text-xs text-[#6B6B6B]">
                      {formatDate(order.createdAt)} · {preview?.title || 'Fiberise order'}
                      {itemCount > 1 ? ` +${itemCount - 1}` : ''}
                    </p>
                  </div>
                  <div className="hidden shrink-0 items-center gap-3 sm:flex">
                    <p className="text-sm font-medium text-[#171717]">
                      {refunded ? (
                        <span className="text-[#2F4A2E]">₹0</span>
                      ) : (
                        <>₹{order.totalAmount?.toFixed(0) ?? '0'}</>
                      )}
                    </p>
                    <ArrowRight className="h-4 w-4 text-[#4E624C] transition-transform group-hover:translate-x-0.5" />
                  </div>
                </Link>
              )
            })}
          </div>

          <div className="flex items-center justify-between gap-2 pt-3">
            <p className="text-xs text-[#8A8A8A]">
              Page {page} of {totalPages}
            </p>
            <div className="flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={!canPrev}
                className="rounded-full border border-[#E4E0D6] bg-white px-3 py-1.5 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setPage(n)}
                  className={`h-8 w-8 rounded-full text-sm font-medium ${
                    n === page
                      ? 'bg-[#4E624C] text-white'
                      : 'border border-[#E4E0D6] bg-white text-[#4A4A4A] hover:bg-[#F4F0E8]'
                  }`}
                >
                  {n}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={!canNext}
                className="rounded-full border border-[#E4E0D6] bg-white px-3 py-1.5 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
