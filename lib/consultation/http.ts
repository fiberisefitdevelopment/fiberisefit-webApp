import { NextResponse } from 'next/server'
import { timingSafeEqual } from 'node:crypto'
import { ConsultError } from './service'
import { CalendarError } from './google-calendar'

export function errorResponse(error: unknown) {
  if (error instanceof ConsultError || error instanceof CalendarError) {
    return NextResponse.json({ error: error.message }, { status: error.status })
  }
  console.error('[Consultation] Unexpected error:', error)
  return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 })
}

/** Constant-time check of a shared secret. False when the secret is not configured. */
export function secretMatches(given: string | null, expected: string | undefined) {
  if (!expected || expected.length < 16 || !given) return false
  const a = Buffer.from(given)
  const b = Buffer.from(expected)
  return a.length === b.length && timingSafeEqual(a, b)
}
