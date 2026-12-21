'use client'

import { Suspense, useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'

interface FeedbackView {
  firstName: string
  sessionNumber: number
  dateLabel: string
  submitted: { rating: number; helpful: string; comments: string } | null
  reviewUrl: string | null
  nextSession: { number: number; sessionsLeft: number; bookUrl: string } | null
}

const HELPFUL = ['Very helpful', 'Somewhat helpful', 'Not helpful']
const RATING_WORDS = ['', 'Poor', 'Below average', 'Okay', 'Good', 'Excellent']

const card = 'rounded-2xl bg-white px-5 py-6 shadow-[0_10px_40px_rgba(0,0,0,0.08)] sm:px-8 sm:py-8'

function Star({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-9 w-9 sm:h-10 sm:w-10" aria-hidden="true">
      <path
        d="M12 2.8l2.83 5.73 6.32.92-4.57 4.46 1.08 6.3L12 17.24l-5.66 2.97 1.08-6.3-4.57-4.46 6.32-.92L12 2.8z"
        fill={filled ? '#000' : 'none'}
        stroke="#000"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function FeedbackFlow() {
  const token = useSearchParams().get('t') || ''
  const [view, setView] = useState<FeedbackView | null>(null)
  const [loadError, setLoadError] = useState('')
  const [rating, setRating] = useState(0)
  const [hover, setHover] = useState(0)
  const [helpful, setHelpful] = useState('')
  const [comments, setComments] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  useEffect(() => {
    if (!token) {
      setLoadError('This feedback link is not complete. Please open it again from WhatsApp.')
      return
    }
    fetch(`/api/consultation/feedback?t=${encodeURIComponent(token)}`)
      .then(async (response) => {
        const body = await response.json().catch(() => ({}))
        if (!response.ok) throw new Error(body.error || 'Something went wrong.')
        return body as FeedbackView
      })
      .then((data) => {
        setView(data)
        if (data.submitted) {
          setRating(data.submitted.rating)
          setHelpful(data.submitted.helpful)
          setComments(data.submitted.comments)
          setDone(true)
        }
      })
      .catch((e: Error) => setLoadError(e.message))
  }, [token])

  async function submit() {
    setError('')
    setSubmitting(true)
    try {
      const response = await fetch('/api/consultation/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ t: token, rating, helpful, comments }),
      })
      const body = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(body.error || 'Could not save your feedback.')
      setView(body)
      setDone(true)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setSubmitting(false)
    }
  }

  if (loadError) {
    return (
      <section className={card}>
        <h1 className="text-2xl font-bold text-black">We couldn&apos;t open this page</h1>
        <p className="mt-3 text-gray-700">{loadError}</p>
      </section>
    )
  }

  if (!view) {
    return (
      <section className={card}>
        <p className="text-center text-gray-600">Loading…</p>
      </section>
    )
  }

  if (done) {
    return (
      <section className={`${card} text-center`}>
        <p className="text-3xl">🌿</p>
        <h1 className="mt-2 text-2xl font-bold text-black">Thank you, {view.firstName}!</h1>
        <p className="mt-3 text-gray-700">Your feedback helps our nutritionists support you better.</p>
        <div className="mt-4 flex justify-center gap-1" aria-label={`${rating} out of 5 stars`}>
          {[1, 2, 3, 4, 5].map((value) => (
            <Star key={value} filled={value <= rating} />
          ))}
        </div>
        {rating >= 4 && view.reviewUrl && (
          <div className="mt-6 rounded-xl bg-[#f4f5f7] px-5 py-5">
            <p className="font-semibold text-black">Glad it helped! Would you share it on Google?</p>
            <p className="mt-1 text-sm text-gray-600">It takes a minute and helps others find us.</p>
            <a
              href={view.reviewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-block w-full rounded-lg bg-black py-3.5 text-base font-semibold text-white hover:bg-gray-800"
            >
              Leave a Google review
            </a>
          </div>
        )}
        {view.nextSession && (
          <div className="mt-6 rounded-xl border border-gray-200 px-5 py-5">
            <p className="font-semibold text-black">
              You have {view.nextSession.sessionsLeft} free consultation{view.nextSession.sessionsLeft > 1 ? 's' : ''} left
            </p>
            <p className="mt-1 text-sm text-gray-600">
              We suggest your next check-in in about 3–4 weeks, so the nutritionist can review your progress.
            </p>
            <a
              href={view.nextSession.bookUrl}
              className="mt-4 inline-block w-full rounded-lg border border-black py-3.5 text-base font-semibold text-black hover:bg-gray-50"
            >
              Book session {view.nextSession.number}
            </a>
          </div>
        )}
      </section>
    )
  }

  const shown = hover || rating

  return (
    <section className={card}>
      <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Consultation feedback</p>
      <h1 className="mt-2 text-2xl font-bold text-black sm:text-3xl">How was your call, {view.firstName}?</h1>
      <p className="mt-2 text-gray-700">
        Your consultation on {view.dateLabel}
        {view.sessionNumber > 1 ? ` (session ${view.sessionNumber})` : ''}.
      </p>

      <div className="mt-6">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-600">Your rating</p>
        <div className="flex items-center gap-1" onMouseLeave={() => setHover(0)} role="radiogroup" aria-label="Rating">
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={rating === value}
              aria-label={`${value} star${value > 1 ? 's' : ''}`}
              onMouseEnter={() => setHover(value)}
              onClick={() => setRating(value)}
              className="rounded-md p-0.5 transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-black"
            >
              <Star filled={value <= shown} />
            </button>
          ))}
        </div>
        <p className="mt-1 h-5 text-sm font-semibold text-black">{RATING_WORDS[shown]}</p>
      </div>

      <div className="mt-5">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-600">Was the advice helpful?</p>
        <div className="flex flex-wrap gap-2">
          {HELPFUL.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setHelpful(item)}
              aria-pressed={helpful === item}
              className={`rounded-full border px-4 py-2 text-sm font-semibold ${
                helpful === item ? 'border-black bg-black text-white' : 'border-gray-200 text-black hover:border-gray-400'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5">
        <label htmlFor="comments" className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-600">
          Anything you&apos;d like to tell us? (optional)
        </label>
        <textarea
          id="comments"
          rows={4}
          value={comments}
          onChange={(e) => setComments(e.target.value)}
          placeholder="What did you like? What could be better?"
          className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-black placeholder:text-gray-400 focus:border-black focus:outline-none focus:ring-2 focus:ring-black"
        />
      </div>

      {error && (
        <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          {error}
        </p>
      )}

      <button
        type="button"
        disabled={!rating || submitting}
        onClick={submit}
        className="mt-5 w-full rounded-lg bg-black py-3.5 text-base font-semibold text-white transition-colors hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {submitting ? 'Sending…' : 'Send feedback'}
      </button>
    </section>
  )
}

export default function ConsultationFeedbackPage() {
  return (
    <div className="min-h-screen bg-[#f4f5f7] pt-28 pb-16">
      <div className="mx-auto max-w-lg px-4 sm:px-6">
        <Suspense fallback={<p className="text-center text-gray-600">Loading…</p>}>
          <FeedbackFlow />
        </Suspense>
      </div>
    </div>
  )
}
