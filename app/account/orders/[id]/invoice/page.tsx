'use client'

import { useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { useOrders } from '@/hooks/useOrders'
import { paymentMethodLabel } from '@/lib/orders/payment-method'
import { downloadOrderInvoicePdf } from '@/lib/orders/generate-invoice-pdf'

function formatDate(dateStr: string) {
  try {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
  } catch {
    return dateStr
  }
}

function formatAddress(address: {
  name?: string | null
  address1?: string | null
  address2?: string | null
  city?: string | null
  province?: string | null
  zip?: string | null
  country?: string | null
  phone?: string | null
} | null) {
  if (!address) return []
  return [
    address.name,
    address.address1,
    address.address2,
    [address.city, address.province, address.zip].filter(Boolean).join(', '),
    address.country,
    address.phone,
  ].filter(Boolean) as string[]
}

export default function OrderInvoicePage() {
  const params = useParams()
  const router = useRouter()
  const { rawOrders, loading, error } = useOrders()
  const orderId = typeof params?.id === 'string' ? decodeURIComponent(params.id) : ''
  const order = rawOrders.find((item) => item.id === orderId)

  useEffect(() => {
    if (error === 'Not authenticated') router.push('/account/login')
  }, [error, router])

  if (loading && !order) {
    return <p className="p-8 text-sm text-[#6B6B6B]">Preparing invoice…</p>
  }

  if (!order) {
    return (
      <div className="p-8">
        <p className="text-[#171717]">Order not found.</p>
        <Link href="/account/orders" className="mt-3 inline-block text-sm text-[#4E624C]">
          Back to orders
        </Link>
      </div>
    )
  }

  const orderNumber = order.orderNumber?.replace(/^#/, '') || order.id
  const payment = paymentMethodLabel(order)
  const subtotal =
    order.items?.reduce((sum, item) => sum + (item.price || 0) * (item.quantity || 1), 0) ??
    order.totalAmount
  const shipping = Math.max(0, (order.totalAmount || 0) - subtotal)
  const billTo = formatAddress(order.billingAddress || order.shippingAddress)
  const shipTo = formatAddress(order.shippingAddress)

  return (
    <div className="invoice-page min-h-screen bg-[#F5F3EF] px-4 py-8 print:bg-white print:p-0">
      <div className="mx-auto max-w-3xl print:max-w-none">
        <div className="mb-4 flex items-center justify-between gap-3 print:hidden">
          <Link href={`/account/orders/${encodeURIComponent(order.id)}`} className="text-sm text-[#4E624C]">
            ← Back to order
          </Link>
          <button
            type="button"
            onClick={() => void downloadOrderInvoicePdf(order)}
            className="rounded-full bg-[#4E624C] px-4 py-2 text-sm font-medium text-white"
          >
            Download PDF
          </button>
        </div>

        <article className="rounded-3xl border border-[#E4E0D6] bg-white p-6 sm:p-8 print:rounded-none print:border-0 print:p-0">
          <header className="flex flex-wrap items-start justify-between gap-6 border-b border-[#E4E0D6] pb-6">
            <div>
              <p className="font-serif text-3xl text-[#171717]">Fiberise Fit</p>
              <p className="mt-2 max-w-xs text-xs leading-5 text-[#6B6B6B]">
                Pride Corporate Park, Building A-153, Sector 136, Noida, Uttar Pradesh – 201304
              </p>
              <p className="mt-1 text-xs text-[#6B6B6B]">support@fiberisefit.com · 7070705026</p>
            </div>
            <div className="text-right">
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#8A8A8A]">Tax invoice</p>
              <p className="mt-1 font-serif text-2xl text-[#171717]">INV-{orderNumber}</p>
              <p className="mt-1 text-sm text-[#6B6B6B]">Order #{orderNumber}</p>
              <p className="text-sm text-[#6B6B6B]">{formatDate(order.createdAt)}</p>
            </div>
          </header>

          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8A8A8A]">Bill to</p>
              <div className="mt-2 space-y-0.5 text-sm text-[#4A4A4A]">
                {billTo.length ? billTo.map((line) => <p key={line}>{line}</p>) : <p>—</p>}
                {order.email ? <p>{order.email}</p> : null}
              </div>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8A8A8A]">Ship to</p>
              <div className="mt-2 space-y-0.5 text-sm text-[#4A4A4A]">
                {shipTo.length ? shipTo.map((line) => <p key={line}>{line}</p>) : <p>—</p>}
              </div>
            </div>
          </div>

          <div className="mt-6 overflow-hidden rounded-2xl border border-[#E4E0D6]">
            <table className="w-full text-sm">
              <thead className="bg-[#FAF8F3] text-left text-[11px] uppercase tracking-[0.14em] text-[#8A8A8A]">
                <tr>
                  <th className="px-4 py-3 font-medium">Item</th>
                  <th className="px-4 py-3 text-right font-medium">Qty</th>
                  <th className="px-4 py-3 text-right font-medium">Price</th>
                  <th className="px-4 py-3 text-right font-medium">Amount</th>
                </tr>
              </thead>
              <tbody>
                {(order.items || []).map((item, index) => (
                  <tr key={`${item.title}-${index}`} className="border-t border-[#E4E0D6]">
                    <td className="px-4 py-3 text-[#171717]">{item.title}</td>
                    <td className="px-4 py-3 text-right text-[#4A4A4A]">{item.quantity || 1}</td>
                    <td className="px-4 py-3 text-right text-[#4A4A4A]">₹{(item.price || 0).toFixed(2)}</td>
                    <td className="px-4 py-3 text-right text-[#171717]">
                      ₹{((item.price || 0) * (item.quantity || 1)).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-6 ml-auto w-full max-w-xs space-y-2 text-sm">
            <div className="flex justify-between text-[#4A4A4A]">
              <span>Subtotal</span>
              <span>₹{subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-[#4A4A4A]">
              <span>Shipping</span>
              <span>{shipping > 0 ? `₹${shipping.toFixed(2)}` : 'Free'}</span>
            </div>
            <div className="flex justify-between border-t border-[#E4E0D6] pt-2 text-base font-semibold text-[#171717]">
              <span>Total</span>
              <span>₹{(order.totalAmount || 0).toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-[#4A4A4A]">
              <span>Payment</span>
              <span>{payment}</span>
            </div>
          </div>

          <p className="mt-8 text-xs leading-5 text-[#8A8A8A]">
            This invoice is generated for your placed Fiberise Fit order, including Cash on Delivery.
            Save this page as PDF from the print dialog.
          </p>
        </article>
      </div>
    </div>
  )
}
