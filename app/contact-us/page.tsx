'use client'

import { useMemo, useState, type ReactNode } from 'react'
import Link from 'next/link'
import {
  ChevronDown,
  Clock3,
  Mail,
  MapPin,
  Package,
  Phone,
  Plus,
  Ticket,
} from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import WhatsAppIcon from '@/components/WhatsAppIcon'

const PHONE_DISPLAY = '7070705026'
const PHONE_TEL = '+917070705026'
const WHATSAPP_E164 = '918679036275'
const SUPPORT_EMAIL = 'support@fiberisefit.com'
const OFFICE_HOURS = 'Mon–Sat, 10:00 am – 6:00 pm IST'
const ADDRESS =
  'Pride Corporate Park, Building A-153, Sector 136, Noida, Uttar Pradesh – 201304'

const REASONS = [
  { id: 'track', label: 'Track my order' },
  { id: 'delivery', label: 'Delivery delay or missing pack' },
  { id: 'how-to-use', label: 'How to take FYBER' },
  { id: 'medical', label: 'Side effects or medical' },
  { id: 'refund', label: 'Refund / money-back' },
  { id: 'pack', label: 'Pack or flavour question' },
  { id: 'other', label: 'Something else' },
] as const

type ReasonId = (typeof REASONS)[number]['id']

const FAQS = [
  {
    q: 'When will I feel FYBER?',
    a: 'Most people notice quieter cravings within the first week when they take FYBER consistently 60 minutes before a meal.',
  },
  {
    q: 'How do I take it?',
    a: 'Mix one sachet in 200–300 ml of water and drink it 60 minutes before lunch or dinner. That is the whole ritual.',
  },
  {
    q: 'How do I track my order?',
    a: 'Use Track order with your AWB or order details. It is faster than waiting for email if you only need shipment status.',
  },
  {
    q: 'How does the 7-day money-back work?',
    a: 'If you are not satisfied, email support@fiberisefit.com within 7 days of ordering with your order ID. We will process a full refund.',
  },
  {
    q: 'Is FYBER safe for daily use, PCOS, or diabetes?',
    a: 'FYBER is a food-based fibre ritual with no stimulants. If you have a medical condition or take prescription medicine, check with your doctor before use.',
  },
  {
    q: 'What is the difference between 7, 30 and 90 days?',
    a: '7 days is the starter trial, 30 days is the daily ritual most people stay on, and 90 days includes a complimentary LYTE Fit Band.',
  },
] as const

const inputClass =
  'w-full border border-[#0F1C21]/15 bg-white px-4 py-3 text-sm text-[#0F1C21] outline-none transition-colors placeholder:text-[#0F1C21]/35 focus:border-[#366F55]'

export default function ContactPage() {
  const { isAuthenticated } = useAuth()
  const [reason, setReason] = useState<ReasonId>('other')
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    orderId: '',
    message: '',
  })
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [feedbackMessage, setFeedbackMessage] = useState('')
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  const reasonLabel = REASONS.find((item) => item.id === reason)?.label ?? 'Something else'
  const needsOrderId = reason === 'track' || reason === 'delivery' || reason === 'refund'

  const whatsappHref = useMemo(() => {
    const text = `Hi Fiberise, I need help with: ${reasonLabel}${
      formData.orderId ? `\nOrder ID: ${formData.orderId}` : ''
    }`
    return `https://wa.me/${WHATSAPP_E164}?text=${encodeURIComponent(text)}`
  }, [formData.orderId, reasonLabel])

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: 'https://fiberisefit.com',
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Contact',
        item: 'https://fiberisefit.com/contact-us',
      },
    ],
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (status === 'loading') return

    setStatus('loading')
    setFeedbackMessage('')

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          orderId: formData.orderId,
          reason,
          subject: reasonLabel,
          message: formData.message,
        }),
      })

      const data = await res.json().catch(() => ({}))

      if (!res.ok) {
        setStatus('error')
        setFeedbackMessage(data.error || 'Something went wrong. Please try again.')
        return
      }

      setStatus('success')
      setFeedbackMessage(
        data.message || 'Thank you. We will get back to you within 24 hours.'
      )
      setFormData({ name: '', email: '', phone: '', orderId: '', message: '' })
    } catch {
      setStatus('error')
      setFeedbackMessage('Something went wrong. Please try again.')
    }
  }

  return (
    <div className="min-h-screen bg-white pt-[5.5rem] font-sans text-[#0F1C21]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <section className="border-b border-[#0F1C21]/10 bg-[#F7F8F7]">
        <div className="mx-auto grid max-w-6xl items-end gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-14 lg:px-8 lg:py-12">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#366F55]">
              Support
            </p>
            <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">
              Get in touch
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#0F1C21]/70">
              Track an order, chat on WhatsApp, or write to us. Shipment status is fastest on
              Track order — messages are answered within 24 hours.
            </p>
          </div>
          <ul className="grid grid-cols-3 border border-[#0F1C21]/10 bg-white">
            <li className="flex flex-col items-center px-2 py-5 text-center sm:px-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#366F55]/10 text-[#366F55]">
                <Clock3 className="h-4 w-4" />
              </span>
              <span className="mt-2.5 text-sm font-semibold leading-snug">24 hours</span>
              <span className="mt-0.5 text-[11px] leading-snug text-[#0F1C21]/55">Email reply</span>
            </li>
            <li className="flex flex-col items-center border-x border-[#0F1C21]/10 px-2 py-5 text-center sm:px-3">
              <WhatsAppIcon className="h-10 w-10" size={40} />
              <span className="mt-2.5 text-sm font-semibold leading-snug">WhatsApp</span>
              <span className="mt-0.5 text-[11px] leading-snug text-[#0F1C21]/55">Quicker help</span>
            </li>
            <li className="flex flex-col items-center px-2 py-5 text-center sm:px-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#366F55]/10 text-[#366F55]">
                <Phone className="h-4 w-4" />
              </span>
              <span className="mt-2.5 text-sm font-semibold leading-snug">10am – 6pm</span>
              <span className="mt-0.5 text-[11px] leading-snug text-[#0F1C21]/55">Mon–Sat, IST</span>
            </li>
          </ul>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        {isAuthenticated ? (
          <div className="mb-10 flex flex-wrap items-center gap-3 border border-[#366F55]/25 bg-[#366F55]/5 px-4 py-3 text-sm">
            <span className="font-medium">You are signed in.</span>
            <Link href="/account/orders" className="underline underline-offset-2 hover:text-[#366F55]">
              See your orders
            </Link>
            <span className="text-[#0F1C21]/30">·</span>
            <Link
              href="/account/tickets"
              className="underline underline-offset-2 hover:text-[#366F55]"
            >
              Open a ticket
            </Link>
          </div>
        ) : null}

        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-14">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#366F55]">
              How can we help?
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {REASONS.map((item) => {
                const selected = reason === item.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setReason(item.id)}
                    className={`border px-3.5 py-2 text-sm transition-colors ${
                      selected
                        ? 'border-[#0F1C21] bg-[#0F1C21] text-white'
                        : 'border-[#0F1C21]/15 bg-white text-[#0F1C21] hover:border-[#0F1C21]/40'
                    }`}
                  >
                    {item.label}
                  </button>
                )
              })}
            </div>

            {reason === 'track' ? (
              <HelperCard
                title="Track first — it is faster"
                body="If you only need shipment status, use Track order. Write to us if tracking looks stuck."
                href="/track"
                linkLabel="Track order"
              />
            ) : null}
            {reason === 'how-to-use' ? (
              <HelperCard
                title="The FYBER ritual"
                body="Mix one sachet in water. Drink it 60 minutes before a meal. Repeat daily."
                href="/special-offer"
                linkLabel="See how to use"
              />
            ) : null}
            {reason === 'refund' ? (
              <HelperCard
                title="7-day money-back"
                body="Email us within 7 days of ordering with your order ID if you are not satisfied."
                href="/policies/cancellation-refund"
                linkLabel="Refund policy"
              />
            ) : null}
            {reason === 'medical' ? (
              <div className="mt-6 border border-[#366F55]/30 bg-[#366F55]/5 px-4 py-4 text-sm leading-relaxed text-[#0F1C21]/75">
                FYBER is a daily fibre ritual, not a medicine. If you are pregnant, nursing, or
                managing a condition such as diabetes or PCOS, please speak with your doctor. We
                can help with product questions — not medical advice.
              </div>
            ) : null}
            {reason === 'pack' ? (
              <HelperCard
                title="7, 30 or 90 days"
                body="Starter is 7 days, Transformation is 30, Ultimate is 90 days plus a LYTE Fit Band."
                href="/special-offer"
                linkLabel="Compare packs"
              />
            ) : null}

            <form
              onSubmit={handleSubmit}
              className="mt-8 border border-[#0F1C21]/10 bg-white p-6 sm:p-8"
            >
              <h2 className="text-xl font-semibold tracking-tight">Send us a message</h2>
              <p className="mt-1 text-sm text-[#0F1C21]/55">
                We reply within 24 hours on working days.
              </p>

              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <Field label="Full name" htmlFor="name">
                  <input
                    id="name"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className={inputClass}
                  />
                </Field>
                <Field label="Email" htmlFor="email">
                  <input
                    id="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className={inputClass}
                  />
                </Field>
                <Field label="Phone" htmlFor="phone">
                  <input
                    id="phone"
                    type="tel"
                    inputMode="numeric"
                    required
                    maxLength={10}
                    placeholder="10-digit mobile"
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        phone: e.target.value.replace(/\D/g, '').slice(0, 10),
                      })
                    }
                    className={inputClass}
                  />
                </Field>
                {needsOrderId ? (
                  <Field label="Order ID (if you have it)" htmlFor="orderId">
                    <input
                      id="orderId"
                      value={formData.orderId}
                      onChange={(e) => setFormData({ ...formData, orderId: e.target.value })}
                      placeholder="Optional"
                      className={inputClass}
                    />
                  </Field>
                ) : (
                  <div className="hidden sm:block" />
                )}
              </div>

              <Field label="Message" htmlFor="message" className="mt-5">
                <textarea
                  id="message"
                  required
                  rows={5}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className={`${inputClass} resize-none`}
                />
              </Field>

              <button
                type="submit"
                disabled={status === 'loading'}
                className="mt-6 flex h-12 w-full items-center justify-center bg-[#0F1C21] text-sm font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#366F55] disabled:opacity-60"
              >
                {status === 'loading' ? 'Sending…' : 'Send message'}
              </button>

              {feedbackMessage ? (
                <p
                  className={`mt-4 text-sm ${
                    status === 'success' ? 'text-[#366F55]' : 'text-red-600'
                  }`}
                >
                  {feedbackMessage}
                </p>
              ) : null}
            </form>
          </div>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="overflow-hidden border border-[#0F1C21]/10">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-3 bg-[#366F55] px-5 py-4 text-white transition-colors hover:bg-[#0F1C21]"
              >
                <span>
                  <span className="block text-xs font-semibold uppercase tracking-[0.16em] text-white/70">
                    Fastest reply
                  </span>
                  <span className="mt-1 block text-base font-semibold">Chat on WhatsApp</span>
                  <span className="mt-0.5 block text-sm text-white/75">
                    Opens with “{reasonLabel}”
                  </span>
                </span>
                <WhatsAppIcon className="h-8 w-8 shrink-0" size={32} />
              </a>

              <div className="grid grid-cols-2 divide-x divide-[#0F1C21]/10 border-b border-[#0F1C21]/10">
                <ActionTile
                  href="/track"
                  icon={Package}
                  title="Track order"
                  body="Live shipment status"
                />
                <ActionTile
                  href="/account/tickets"
                  icon={Ticket}
                  title="Raise a ticket"
                  body="Delivery follow-ups"
                />
              </div>

              <div className="bg-[#F7F8F7] px-5 py-5">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#366F55]">
                  Direct lines
                </p>
                <div className="mt-4 space-y-4 text-sm">
                  <a
                    href={`tel:${PHONE_TEL}`}
                    className="flex items-start gap-3 hover:text-[#366F55]"
                  >
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#366F55]" />
                    <span>
                      <span className="block font-medium">{PHONE_DISPLAY}</span>
                      <span className="text-[#0F1C21]/55">{OFFICE_HOURS}</span>
                    </span>
                  </a>
                  <a
                    href={`mailto:${SUPPORT_EMAIL}`}
                    className="flex items-start gap-3 hover:text-[#366F55]"
                  >
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#366F55]" />
                    <span>
                      <span className="block font-medium">{SUPPORT_EMAIL}</span>
                      <span className="text-[#0F1C21]/55">Replies within 24 hours</span>
                    </span>
                  </a>
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#366F55]" />
                    <span>
                      <span className="block font-medium">Noida office</span>
                      <span className="text-[#0F1C21]/55">{ADDRESS}</span>
                      <span className="mt-1 block text-xs text-[#0F1C21]/40">
                        Registered office · not a walk-in store
                      </span>
                    </span>
                  </div>
                </div>
              </div>

              <ol className="divide-y divide-[#0F1C21]/10 border-t border-[#0F1C21]/10">
                {[
                  { n: '01', t: 'Choose a reason', d: 'So we send you to the fastest path.' },
                  { n: '02', t: 'Track or chat', d: 'Orders go to Track or WhatsApp first.' },
                  { n: '03', t: 'Or write to us', d: 'We reply on email within 24 hours.' },
                ].map((step) => (
                  <li key={step.n} className="flex gap-4 px-5 py-3.5">
                    <span className="text-lg font-semibold leading-none text-[#366F55]">{step.n}</span>
                    <span>
                      <span className="block text-sm font-medium">{step.t}</span>
                      <span className="text-xs text-[#0F1C21]/55">{step.d}</span>
                    </span>
                  </li>
                ))}
              </ol>

              <div className="bg-[#0F1C21] px-5 py-5 text-white">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/55">
                  7-day money-back
                </p>
                <p className="mt-2 text-sm leading-relaxed text-white/85">
                  Try FYBER for 7 days. If it is not for you, email us with your order ID for a
                  full refund.
                </p>
                <Link
                  href="/policies/cancellation-refund"
                  className="mt-3 inline-block text-xs font-semibold uppercase tracking-[0.14em] text-[#9ecbb4] hover:text-white"
                >
                  Refund policy →
                </Link>
              </div>
            </div>
          </aside>
        </div>

        <section className="mt-16 border-t border-[#0F1C21]/10 pt-12">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#366F55]">
            Before you write
          </p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight">
            Quick answers
          </h2>
          <div className="mt-8 divide-y divide-[#0F1C21]/10 border-y border-[#0F1C21]/10">
            {FAQS.map((item, index) => {
              const open = openFaq === index
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? null : index)}
                    className="flex w-full items-center justify-between gap-4 py-4 text-left"
                  >
                    <span className="text-sm font-medium sm:text-base">{item.q}</span>
                    {open ? (
                      <ChevronDown className="h-4 w-4 shrink-0 text-[#366F55]" />
                    ) : (
                      <Plus className="h-4 w-4 shrink-0 text-[#0F1C21]/40" />
                    )}
                  </button>
                  {open ? (
                    <p className="pb-4 pr-8 text-sm leading-relaxed text-[#0F1C21]/70">{item.a}</p>
                  ) : null}
                </div>
              )
            })}
          </div>
        </section>
      </div>
    </div>
  )
}

function Field({
  label,
  htmlFor,
  children,
  className = '',
}: {
  label: string
  htmlFor: string
  children: ReactNode
  className?: string
}) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="mb-2 block text-sm font-medium">
        {label}
      </label>
      {children}
    </div>
  )
}

function HelperCard({
  title,
  body,
  href,
  linkLabel,
}: {
  title: string
  body: string
  href: string
  linkLabel: string
}) {
  return (
    <div className="mt-6 flex flex-col gap-3 border border-[#0F1C21]/10 bg-[#F7F8F7] px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-sm font-semibold">{title}</p>
        <p className="mt-1 text-sm text-[#0F1C21]/65">{body}</p>
      </div>
      <Link
        href={href}
        className="shrink-0 text-sm font-semibold uppercase tracking-[0.12em] text-[#366F55] hover:text-[#0F1C21]"
      >
        {linkLabel} →
      </Link>
    </div>
  )
}

function ActionTile({
  href,
  icon: Icon,
  title,
  body,
  external = false,
}: {
  href: string
  icon: typeof Package
  title: string
  body: string
  external?: boolean
}) {
  const className =
    'group flex flex-col gap-3 bg-white p-4 transition-colors hover:bg-[#F7F8F7]'
  const inner = (
    <>
      <span className="flex h-9 w-9 items-center justify-center border border-[#0F1C21]/10 text-[#366F55]">
        <Icon className="h-4 w-4" />
      </span>
      <span>
        <span className="block text-sm font-semibold">{title}</span>
        <span className="mt-0.5 block text-xs leading-snug text-[#0F1C21]/55">{body}</span>
      </span>
    </>
  )

  if (external || href.startsWith('tel:') || href.startsWith('https:')) {
    return (
      <a
        href={href}
        className={className}
        {...(href.startsWith('https:')
          ? { target: '_blank', rel: 'noopener noreferrer' }
          : {})}
      >
        {inner}
      </a>
    )
  }

  return (
    <Link href={href} className={className}>
      {inner}
    </Link>
  )
}
