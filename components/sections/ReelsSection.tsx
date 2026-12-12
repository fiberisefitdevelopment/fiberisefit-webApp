'use client'

import { useState, useRef, useEffect } from 'react'
import ReelCard from './reels/ReelCard'
import { buildHomepageReels } from '@/lib/reels-config'
import { cn } from '@/lib/utils'

const duplicatedReels = (() => {
  const reelsData = buildHomepageReels()
  return [...reelsData, ...reelsData]
})()

export default function ReelsSection({
  className = '',
  edgeFromClassName = 'from-[#faf8f3]',
}: {
  className?: string
  edgeFromClassName?: string
}) {
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null)
  const [isGlobalMuted, setIsGlobalMuted] = useState(true)
  const sectionRef = useRef<HTMLElement>(null)
  const scrollerRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const offsetRef = useRef(0)
  const dragRef = useRef<{ pointerId: number; startX: number; startOffset: number } | null>(null)
  const draggedRef = useRef(false)
  const pausedRef = useRef(false)
  const userPlayingRef = useRef(false)
  const resumeTimerRef = useRef<number>(0)
  const IDLE_RESUME_MS = 2500

  const clearResumeTimer = () => {
    if (resumeTimerRef.current) {
      window.clearTimeout(resumeTimerRef.current)
      resumeTimerRef.current = 0
    }
  }

  const scheduleIdleResume = (delay = IDLE_RESUME_MS) => {
    clearResumeTimer()
    resumeTimerRef.current = window.setTimeout(() => {
      userPlayingRef.current = false
      pausedRef.current = false
    }, delay)
  }

  const pauseAutoScroll = () => {
    pausedRef.current = true
    clearResumeTimer()
  }

  const pauseForUser = () => {
    pausedRef.current = true
    scheduleIdleResume()
  }

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (!userPlayingRef.current) pausedRef.current = false
        } else {
          setActiveVideoId(null)
          setIsGlobalMuted(true)
          userPlayingRef.current = false
          pauseAutoScroll()
        }
      },
      { threshold: 0 }
    )

    observer.observe(section)
    return () => observer.disconnect()
  }, [])

  const applyOffset = () => {
    const track = trackRef.current
    if (!track) return
    const loopAt = track.scrollWidth / 2
    if (loopAt > 0) {
      offsetRef.current = ((offsetRef.current % loopAt) + loopAt) % loopAt
    }
    track.style.transform = `translate3d(${-offsetRef.current}px, 0, 0)`
  }

  useEffect(() => {
    let raf = 0
    const tick = () => {
      if (!pausedRef.current && !userPlayingRef.current && !dragRef.current) {
        offsetRef.current += 0.75
        applyOffset()
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  useEffect(() => {
    const el = scrollerRef.current
    if (!el) return

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return
      dragRef.current = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startOffset: offsetRef.current,
      }
      draggedRef.current = false
      pauseForUser()
    }
    const onPointerMove = (event: PointerEvent) => {
      const drag = dragRef.current
      if (!drag || drag.pointerId !== event.pointerId) return
      const delta = event.clientX - drag.startX
      if (Math.abs(delta) > 6) draggedRef.current = true
      offsetRef.current = drag.startOffset - delta
      applyOffset()
    }
    const onPointerEnd = (event: PointerEvent) => {
      const drag = dragRef.current
      if (!drag || drag.pointerId !== event.pointerId) return
      dragRef.current = null
      scheduleIdleResume(600)
    }
    const onClickCapture = (event: MouseEvent) => {
      if (!draggedRef.current) return
      draggedRef.current = false
      event.preventDefault()
      event.stopPropagation()
    }
    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return
      offsetRef.current += event.deltaX
      applyOffset()
      pauseForUser()
    }

    el.addEventListener('pointerdown', onPointerDown)
    el.addEventListener('pointermove', onPointerMove)
    el.addEventListener('pointerup', onPointerEnd)
    el.addEventListener('pointercancel', onPointerEnd)
    el.addEventListener('click', onClickCapture, true)
    el.addEventListener('wheel', onWheel, { passive: true })

    return () => {
      el.removeEventListener('pointerdown', onPointerDown)
      el.removeEventListener('pointermove', onPointerMove)
      el.removeEventListener('pointerup', onPointerEnd)
      el.removeEventListener('pointercancel', onPointerEnd)
      el.removeEventListener('click', onClickCapture, true)
      el.removeEventListener('wheel', onWheel)
      clearResumeTimer()
    }
  }, [])

  const stopUserPlayback = () => {
    if (!userPlayingRef.current) return
    userPlayingRef.current = false
    setIsGlobalMuted(true)
    setActiveVideoId(null)
  }

  useEffect(() => {
    const el = scrollerRef.current
    if (!el) return

    const onPointerMove = (event: PointerEvent) => {
      const drag = dragRef.current
      if (!drag || drag.pointerId !== event.pointerId || !userPlayingRef.current) return
      if (Math.abs(event.clientX - drag.startX) > 6) {
        stopUserPlayback()
        scheduleIdleResume()
      }
    }
    el.addEventListener('pointermove', onPointerMove)
    return () => el.removeEventListener('pointermove', onPointerMove)
  }, [])

  const handleToggleMute = () => {
    pauseForUser()
    setIsGlobalMuted((prev) => !prev)
  }

  const handleActivateReel = (uniqueKey: string) => {
    pauseForUser()
    if (activeVideoId === uniqueKey && userPlayingRef.current) {
      userPlayingRef.current = false
      setActiveVideoId(null)
      return
    }
    userPlayingRef.current = true
    setActiveVideoId(uniqueKey)
    setIsGlobalMuted(false)
  }

  return (
    <section
      ref={sectionRef}
      className={cn(
        'relative w-full max-w-full overflow-x-hidden bg-fyber-ivory-dream pb-12 pt-8 md:pb-16 md:pt-10 lg:pb-20 lg:pt-12',
        className
      )}
    >
      <div className="relative mx-auto mb-8 max-w-7xl px-4 text-center sm:px-6 md:mb-10 lg:px-8">
        <h2 className="text-sm font-semibold uppercase tracking-[0.22em] text-[#8a7a62] md:text-base">
          Real stories, real recommendations
        </h2>
      </div>

      <div className="relative w-full max-w-full min-w-0">
        <div
          aria-hidden
          className={`pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r ${edgeFromClassName} to-transparent md:w-16 lg:w-24`}
        />
        <div
          aria-hidden
          className={`pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l ${edgeFromClassName} to-transparent md:w-16 lg:w-24`}
        />
        <div
          ref={scrollerRef}
          className="w-full min-w-0 overflow-hidden px-6 pb-2 md:px-10 lg:px-14"
          style={{ touchAction: 'pan-y' }}
        >
          <div
            ref={trackRef}
            className="flex w-max gap-3 md:gap-4"
            style={{ transform: 'translate3d(0, 0, 0)' }}
          >
            {duplicatedReels.map((reel, index) => {
              const uniqueKey = `${reel.id}-${index}`

              return (
                <ReelCard
                  key={uniqueKey}
                  reel={reel}
                  isActive={activeVideoId === uniqueKey}
                  isMuted={isGlobalMuted}
                  onActivate={() => handleActivateReel(uniqueKey)}
                  onToggleMute={handleToggleMute}
                  onHoverStart={() => pauseForUser()}
                  onHoverEnd={() => scheduleIdleResume()}
                />
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
