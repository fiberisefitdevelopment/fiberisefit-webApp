'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']

function pad(n: number) {
  return String(n).padStart(2, '0')
}

function toKey(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

function parseKey(key: string) {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, (m || 1) - 1, d || 1)
}

function formatLabel(key: string) {
  return parseKey(key).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function startOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1)
}

function addMonths(date: Date, amount: number) {
  return new Date(date.getFullYear(), date.getMonth() + amount, 1)
}

interface DateRangePickerProps {
  fromDate: string
  toDate: string
  onChange: (range: { from: string; to: string }) => void
}

export function DateRangePicker({ fromDate, toDate, onChange }: DateRangePickerProps) {
  const [open, setOpen] = useState(false)
  const [month, setMonth] = useState(() => startOfMonth(fromDate ? parseKey(fromDate) : new Date()))
  const [draftFrom, setDraftFrom] = useState(fromDate)
  const [draftTo, setDraftTo] = useState(toDate)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    setDraftFrom(fromDate)
    setDraftTo(toDate)
    setMonth(startOfMonth(fromDate ? parseKey(fromDate) : new Date()))
  }, [open, fromDate, toDate])

  useEffect(() => {
    function onPointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    return () => document.removeEventListener('mousedown', onPointerDown)
  }, [])

  const days = useMemo(() => {
    const first = startOfMonth(month)
    const startOffset = (first.getDay() + 6) % 7
    const gridStart = new Date(first)
    gridStart.setDate(first.getDate() - startOffset)
    return Array.from({ length: 42 }, (_, i) => {
      const date = new Date(gridStart)
      date.setDate(gridStart.getDate() + i)
      return date
    })
  }, [month])

  const applyRange = (from: string, to: string) => {
    if (from && to && from > to) {
      onChange({ from: to, to: from })
      return
    }
    onChange({ from, to: to || from })
  }

  const selectDay = (date: Date) => {
    const key = toKey(date)
    if (!draftFrom || (draftFrom && draftTo)) {
      setDraftFrom(key)
      setDraftTo('')
      return
    }
    const from = draftFrom <= key ? draftFrom : key
    const to = draftFrom <= key ? key : draftFrom
    setDraftFrom(from)
    setDraftTo(to)
    applyRange(from, to)
    setOpen(false)
  }

  const label =
    fromDate && toDate
      ? fromDate === toDate
        ? formatLabel(fromDate)
        : `${formatLabel(fromDate)} – ${formatLabel(toDate)}`
      : fromDate
        ? `${formatLabel(fromDate)} – …`
        : 'Date range'

  return (
    <div ref={rootRef} className="relative sm:col-span-2 lg:col-span-1">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex w-full items-center justify-between gap-2 rounded-xl border border-[#E4E0D6] bg-[#FAF8F3] px-3 py-2 text-left text-sm text-[#171717] outline-none focus:border-[#4E624C]"
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        <span className={fromDate ? 'truncate text-[#171717]' : 'text-[#8A8A8A]'}>{label}</span>
        <CalendarDays className="h-4 w-4 shrink-0 text-[#4E624C]" />
      </button>

      {open ? (
        <div className="absolute right-0 z-30 mt-2 w-[300px] rounded-2xl border border-[#E4E0D6] bg-white p-3 shadow-[0_16px_40px_-24px_rgba(23,23,23,0.45)]">
          <div className="mb-2 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setMonth((current) => addMonths(current, -1))}
              className="rounded-full p-1.5 text-[#4A4A4A] hover:bg-[#F4F0E8]"
              aria-label="Previous month"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <p className="text-sm font-semibold text-[#171717]">
              {month.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
            </p>
            <button
              type="button"
              onClick={() => setMonth((current) => addMonths(current, 1))}
              className="rounded-full p-1.5 text-[#4A4A4A] hover:bg-[#F4F0E8]"
              aria-label="Next month"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <p className="mb-2 text-[11px] text-[#8A8A8A]">Select start date, then end date</p>

          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-medium text-[#8A8A8A]">
            {WEEKDAYS.map((day) => (
              <span key={day} className="py-1">
                {day}
              </span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {days.map((date) => {
              const key = toKey(date)
              const inMonth = date.getMonth() === month.getMonth()
              const start = draftFrom
              const end = draftTo || draftFrom
              const isStart = start === key
              const isEnd = Boolean(draftTo) && draftTo === key
              const inRange = Boolean(start && end && key >= start && key <= end)
              return (
                <button
                  key={key + String(date.getMonth())}
                  type="button"
                  onClick={() => selectDay(date)}
                  className={`h-8 rounded-full text-sm ${
                    isStart || isEnd
                      ? 'bg-[#4E624C] font-semibold text-white'
                      : inRange
                        ? 'bg-[#D7E4D4] text-[#2F4A2E]'
                        : inMonth
                          ? 'text-[#171717] hover:bg-[#F4F0E8]'
                          : 'text-[#C9C4B8] hover:bg-[#F4F0E8]'
                  }`}
                >
                  {date.getDate()}
                </button>
              )
            })}
          </div>

          <div className="mt-3 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                setDraftFrom('')
                setDraftTo('')
                onChange({ from: '', to: '' })
                setOpen(false)
              }}
              className="text-xs font-medium text-[#8A5A4A] hover:underline"
            >
              Clear dates
            </button>
            <button
              type="button"
              onClick={() => {
                if (draftFrom) applyRange(draftFrom, draftTo || draftFrom)
                setOpen(false)
              }}
              className="rounded-full bg-[#4E624C] px-3 py-1.5 text-xs font-medium text-white"
            >
              Done
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
