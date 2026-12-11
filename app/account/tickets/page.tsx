'use client'

import { useCallback, useEffect, useState } from 'react'
import { LifeBuoy, Plus } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import IssueWithOrderModal from '@/components/IssueWithOrderModal'

type TicketStatus = 'open' | 'in_progress' | 'closed'

interface SupportTicket {
  id: string
  ticketId: string | null
  name: string | null
  phone: string | null
  orderId: string | null
  issueType: string | null
  description: string | null
  imageUrl: string | null
  status: TicketStatus | string | null
  createdAt: string | null
}

interface TicketComment {
  id: string
  message: string
  authorName: string | null
  authorType: 'user' | 'agent' | 'system' | string
  createdAt: string | null
}

function formatDateTime(dateStr: string | null) {
  if (!dateStr) return '—'
  try {
    return new Date(dateStr).toLocaleString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return dateStr
  }
}

function statusClass(status: string | null) {
  const s = (status || '').toLowerCase()
  if (s === 'closed') return 'bg-[#F4F0E8] text-[#5C5C5C]'
  if (s === 'in_progress') return 'bg-[#F4E4C8] text-[#7A5A20]'
  return 'bg-[#D7E4D4] text-[#2F4A2E]'
}

export default function AccountTicketsPage() {
  const { phone: authPhone } = useAuth()
  const phoneDigits = (authPhone || '').replace(/\D/g, '').slice(-10)

  const [tickets, setTickets] = useState<SupportTicket[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [comments, setComments] = useState<TicketComment[]>([])
  const [loadingComments, setLoadingComments] = useState(false)
  const [commentInput, setCommentInput] = useState('')
  const [commentSubmitting, setCommentSubmitting] = useState(false)
  const [commentError, setCommentError] = useState<string | null>(null)
  const [modalOpen, setModalOpen] = useState(false)

  const selected = tickets.find((t) => t.id === selectedId) || null
  const hasActive = tickets.some((t) => {
    const s = (t.status || '').toLowerCase()
    return s === 'open' || s === 'in_progress'
  })

  const loadTickets = useCallback(async () => {
    if (!phoneDigits) return
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`/api/support/tickets?phone=${encodeURIComponent(phoneDigits)}&limit=500`)
      if (!res.ok) throw new Error('Failed to load tickets')
      const data = (await res.json()) as { tickets?: SupportTicket[] }
      const list = data.tickets || []
      setTickets(list)
      setSelectedId((current) => current && list.some((t) => t.id === current) ? current : list[0]?.id || null)
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to load tickets')
    } finally {
      setLoading(false)
    }
  }, [phoneDigits])

  useEffect(() => {
    void loadTickets()
  }, [loadTickets])

  useEffect(() => {
    if (!selectedId) {
      setComments([])
      return
    }
    const ticketDocId = selectedId
    let cancelled = false
    async function fetchComments() {
      setLoadingComments(true)
      setCommentError(null)
      try {
        const res = await fetch(`/api/support/tickets/${encodeURIComponent(ticketDocId)}/comments`)
        if (!res.ok) throw new Error('Failed to load comments')
        const data = (await res.json()) as { comments?: TicketComment[] }
        if (!cancelled) setComments(data.comments || [])
      } catch (e: unknown) {
        if (!cancelled) setCommentError(e instanceof Error ? e.message : 'Failed to load comments')
      } finally {
        if (!cancelled) setLoadingComments(false)
      }
    }
    fetchComments()
    return () => {
      cancelled = true
    }
  }, [selectedId])

  const submitComment = async () => {
    if (!selectedId || !commentInput.trim()) return
    setCommentSubmitting(true)
    setCommentError(null)
    try {
      const res = await fetch(`/api/support/tickets/${encodeURIComponent(selectedId)}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: commentInput.trim(), authorType: 'user' }),
      })
      const data = (await res.json().catch(() => ({}))) as { success?: boolean; message?: string }
      if (!res.ok || !data.success) throw new Error(data.message || 'Failed to post comment')
      setCommentInput('')
      const commentsRes = await fetch(`/api/support/tickets/${encodeURIComponent(selectedId)}/comments`)
      if (commentsRes.ok) {
        const commentsData = (await commentsRes.json()) as { comments?: TicketComment[] }
        setComments(commentsData.comments || [])
      }
    } catch (e: unknown) {
      setCommentError(e instanceof Error ? e.message : 'Failed to post comment')
    } finally {
      setCommentSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-[#EEEEEE] pb-4">
        <h2 className="text-[22px] font-semibold tracking-tight text-[#111111]">Tickets</h2>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-md bg-[#111111] px-4 py-2 text-sm font-medium text-white hover:bg-black"
        >
          <Plus className="h-4 w-4" />
          Raise a ticket
        </button>
      </div>

      {hasActive ? (
        <p className="text-xs text-[#6B6B6B]">
          You already have an open ticket. Continue the conversation below, or wait until it is closed to raise a new one.
        </p>
      ) : null}

      {loading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-16 animate-pulse rounded-xl bg-[#EFEFEF]" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-100 bg-white p-6 text-sm text-red-600">{error}</div>
      ) : tickets.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#D9D3C6] bg-white/60 px-6 py-16 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#D7E4D4] text-[#4E624C]">
            <LifeBuoy className="h-6 w-6" />
          </div>
          <p className="font-serif text-2xl text-[#171717]">No tickets yet</p>
          <p className="mx-auto mt-2 max-w-sm text-sm text-[#6B6B6B]">
            Need help with an order or delivery? Raise a ticket and our team will pick it up.
          </p>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="mt-6 inline-flex items-center rounded-full bg-[#171717] px-6 py-3 text-sm font-semibold text-white hover:bg-black"
          >
            Raise a ticket
          </button>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.15fr)]">
          <div className="space-y-2">
            {tickets.map((ticket) => {
              const active = ticket.id === selectedId
              return (
                <button
                  key={ticket.id}
                  type="button"
                  onClick={() => setSelectedId(ticket.id)}
                  className={`w-full rounded-2xl border px-3 py-2.5 text-left transition-colors ${
                    active
                      ? 'border-[#4E624C] bg-white'
                      : 'border-[#E4E0D6] bg-white/80 hover:border-[#4E624C]/40 hover:bg-[#FAF8F3]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-semibold text-[#171717]">
                      {ticket.ticketId || ticket.id}
                    </p>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide ${statusClass(ticket.status)}`}>
                      {(ticket.status || 'open').toString().replace('_', ' ')}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-xs text-[#6B6B6B]">
                    {ticket.issueType ? `${ticket.issueType} · ` : ''}
                    {ticket.orderId ? `Order ${ticket.orderId} · ` : ''}
                    {formatDateTime(ticket.createdAt)}
                  </p>
                </button>
              )
            })}
          </div>

          <div className="rounded-2xl border border-[#E4E0D6] bg-white p-4 sm:p-5">
            {selected ? (
              <div className="space-y-4">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-serif text-2xl text-[#171717]">
                      {selected.ticketId || selected.id}
                    </h2>
                    <span className={`rounded-full px-2.5 py-1 text-[11px] font-medium uppercase tracking-wide ${statusClass(selected.status)}`}>
                      {(selected.status || 'open').toString().replace('_', ' ')}
                    </span>
                  </div>
                  {selected.issueType ? (
                    <p className="mt-2 text-sm font-medium text-[#111111]">{selected.issueType}</p>
                  ) : null}
                  <p className="mt-2 text-sm text-[#4A4A4A]">{selected.description || 'No description'}</p>
                  <p className="mt-2 text-xs text-[#8A8A8A]">
                    Opened {formatDateTime(selected.createdAt)}
                    {selected.orderId ? ` · Order ${selected.orderId}` : ''}
                  </p>
                </div>

                <div className="border-t border-[#E4E0D6] pt-4">
                  <h3 className="mb-3 text-sm font-semibold text-[#171717]">Conversation</h3>
                  {loadingComments ? (
                    <p className="text-sm text-[#6B6B6B]">Loading comments...</p>
                  ) : comments.length === 0 ? (
                    <p className="text-sm text-[#6B6B6B]">No comments yet. You can post an update below.</p>
                  ) : (
                    <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
                      {comments.map((comment) => (
                        <div key={comment.id} className="rounded-xl bg-[#F4F0E8] p-3">
                          <p className="text-sm text-[#171717]">{comment.message}</p>
                          <p className="mt-1 text-xs text-[#8A8A8A]">
                            {(comment.authorType || 'user').toUpperCase()} · {formatDateTime(comment.createdAt)}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {(selected.status || '').toLowerCase() !== 'closed' ? (
                    <div className="mt-3 space-y-2">
                      <textarea
                        value={commentInput}
                        onChange={(e) => setCommentInput(e.target.value)}
                        placeholder="Write an update or question..."
                        rows={3}
                        className="w-full rounded-2xl border border-[#E4E0D6] bg-[#FAF8F3] px-3 py-2 text-sm text-[#171717] outline-none focus:border-[#4E624C]"
                      />
                      {commentError ? <p className="text-xs text-red-600">{commentError}</p> : null}
                      <button
                        type="button"
                        onClick={submitComment}
                        disabled={commentSubmitting || !commentInput.trim()}
                        className="inline-flex items-center rounded-full bg-[#4E624C] px-4 py-2 text-sm font-medium text-white hover:bg-[#3E513C] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {commentSubmitting ? 'Posting...' : 'Post comment'}
                      </button>
                    </div>
                  ) : (
                    <p className="mt-3 text-xs text-[#8A8A8A]">This ticket is closed. Raise a new one if you need more help.</p>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-sm text-[#6B6B6B]">Select a ticket to see the conversation.</p>
            )}
          </div>
        </div>
      )}

      <IssueWithOrderModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false)
          void loadTickets()
        }}
        prefillPhone={authPhone || ''}
      />
    </div>
  )
}
