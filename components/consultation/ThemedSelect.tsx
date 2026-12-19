'use client'

import { useEffect, useId, useRef, useState } from 'react'

export interface SelectOption {
  value: string
  label: string
}

interface ThemedSelectProps {
  id?: string
  value: string
  options: (string | SelectOption)[]
  placeholder?: string
  onChange: (value: string) => void
  ariaLabel?: string
}

const normalize = (option: string | SelectOption): SelectOption =>
  typeof option === 'string' ? { value: option, label: option } : option

export default function ThemedSelect({ id, value, options, placeholder = 'Choose one', onChange, ariaLabel }: ThemedSelectProps) {
  const items = options.map(normalize)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const rootRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const listId = useId()
  const selected = items.find((item) => item.value === value)

  useEffect(() => {
    if (!open) return
    const close = (event: MouseEvent | TouchEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    document.addEventListener('touchstart', close)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('touchstart', close)
    }
  }, [open])

  useEffect(() => {
    if (open && active >= 0) {
      listRef.current?.children[active]?.scrollIntoView({ block: 'nearest' })
    }
  }, [open, active])

  function openList() {
    setActive(Math.max(0, items.findIndex((item) => item.value === value)))
    setOpen(true)
  }

  function choose(index: number) {
    const item = items[index]
    if (!item) return
    onChange(item.value)
    setOpen(false)
  }

  function onKeyDown(event: React.KeyboardEvent) {
    if (!open && ['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
      event.preventDefault()
      openList()
      return
    }
    if (!open) return
    if (event.key === 'Escape') {
      event.preventDefault()
      setOpen(false)
    } else if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActive((index) => Math.min(items.length - 1, index + 1))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActive((index) => Math.max(0, index - 1))
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      choose(active)
    } else if (event.key === 'Tab') {
      setOpen(false)
    }
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={ariaLabel}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={onKeyDown}
        className={`flex w-full items-center justify-between gap-2 rounded-lg border bg-white px-4 py-3 text-left transition-colors focus:outline-none focus:ring-2 focus:ring-black ${
          open ? 'border-black' : 'border-gray-200 hover:border-gray-400'
        }`}
      >
        <span className={`truncate ${selected ? 'text-black' : 'text-gray-400'}`}>{selected?.label || placeholder}</span>
        <svg
          className={`h-4 w-4 shrink-0 text-black transition-transform ${open ? 'rotate-180' : ''}`}
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="M5 7.5 10 12.5 15 7.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open && (
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          className="absolute left-0 right-0 z-30 mt-2 max-h-64 overflow-auto rounded-xl border border-gray-200 bg-white p-1.5 shadow-[0_10px_40px_rgba(0,0,0,0.12)]"
        >
          {items.map((item, index) => {
            const isSelected = item.value === value
            return (
              <li
                key={item.value}
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setActive(index)}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => choose(index)}
                className={`flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-sm ${
                  isSelected
                    ? 'bg-black font-semibold text-white'
                    : index === active
                      ? 'bg-[#f4f5f7] text-black'
                      : 'text-black'
                }`}
              >
                <span>{item.label}</span>
                {isSelected && (
                  <svg className="h-4 w-4 shrink-0" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                    <path d="M4.5 10.5 8.5 14.5 15.5 6.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
