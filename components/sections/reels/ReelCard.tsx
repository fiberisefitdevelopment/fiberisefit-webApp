'use client'

import { useRef, useEffect, useState, useCallback } from 'react'
import { Play, Pause, Volume2, VolumeX } from 'lucide-react'
import type { ReelMedia } from '@/lib/reels-config'

interface ReelCardProps {
  reel: ReelMedia
  isActive: boolean
  isMuted: boolean
  onActivate: () => void
  onToggleMute: () => void
  onHoverStart: () => void
  onHoverEnd: () => void
}

export default function ReelCard({
  reel,
  isActive,
  isMuted,
  onActivate,
  onToggleMute,
  onHoverStart,
  onHoverEnd,
}: ReelCardProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)

  const [isIntersecting, setIsIntersecting] = useState(false)
  const [hasLoaded, setHasLoaded] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const observer = new IntersectionObserver(
      ([entry]) => setIsIntersecting(entry.isIntersecting),
      { rootMargin: '80px', threshold: 0 }
    )
    observer.observe(container)
    return () => observer.unobserve(container)
  }, [])

  const attemptPlay = useCallback(() => {
    const video = videoRef.current
    if (!video) return

    video.muted = isMuted

    const playPromise = video.play()
    if (playPromise !== undefined) {
      playPromise.catch((error) => {
        if (error.name === 'NotAllowedError' && isMuted) {
          video.muted = true
          video.play().catch(() => {})
        }
      })
    }
  }, [isMuted])

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    if (isActive && isIntersecting) {
      if (video.readyState >= 2) {
        attemptPlay()
      } else {
        const onCanPlay = () => {
          attemptPlay()
          video.removeEventListener('canplay', onCanPlay)
        }
        video.addEventListener('canplay', onCanPlay)
        return () => video.removeEventListener('canplay', onCanPlay)
      }
    } else {
      video.pause()
    }
  }, [isActive, isIntersecting, attemptPlay])

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    video.muted = isMuted
  }, [isMuted])

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    if (!isActive) {
      video.pause()
      if (video.getAttribute('src')) {
        video.removeAttribute('src')
        video.load()
      }
      setHasLoaded(false)
      setIsPlaying(false)
      return
    }

    if (hasLoaded) return
    video.src = reel.videoUrl
    video.muted = isMuted
    video.load()
    setHasLoaded(true)
  }, [isActive, hasLoaded, reel.videoUrl, isMuted])

  useEffect(() => {
    setHasLoaded(false)
    setIsPlaying(false)
  }, [reel.id, reel.videoUrl])

  return (
    <div
      ref={containerRef}
      className="flex-shrink-0 group cursor-pointer"
      onMouseEnter={onHoverStart}
      onMouseLeave={onHoverEnd}
      onClick={onActivate}
    >
      <div className="relative aspect-[9/16] overflow-hidden rounded-[22px] bg-[#F2F0EB] shadow-[0_12px_28px_rgba(61,56,48,0.12)] w-[200px] md:w-[240px] lg:w-[260px]">
        <div className="absolute inset-0 flex items-center justify-center">
          {/* Native img so Instagram WebView skips the Next image optimizer. */}
          <img
            src={reel.posterUrl}
            alt=""
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${
              isPlaying ? 'opacity-0' : 'opacity-100'
            }`}
            loading="lazy"
            decoding="async"
            draggable={false}
          />

          <video
            ref={videoRef}
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${
              isPlaying ? 'opacity-100' : 'opacity-0'
            }`}
            loop
            playsInline
            muted={isMuted}
            preload="none"
            onPlaying={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
          />

          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[52%]"
            style={{
              background:
                'linear-gradient(to top, #3b3836 0%, #3b3836 40%, rgba(59,56,54,0.88) 62%, transparent 100%)',
            }}
          />
        </div>

        <img
          src="/icons/fiberise-mark-white.png"
          alt=""
          aria-hidden
          className="pointer-events-none absolute right-2.5 top-2.5 z-30 h-3.5 w-auto select-none opacity-90 drop-shadow-[0_1px_1px_rgba(18,34,50,0.45)] md:h-4"
        />

        {!isActive && (
          <div className="absolute top-3 left-3 pointer-events-none z-10">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F2F0EB]/25 backdrop-blur-md ring-1 ring-[#F2F0EB]/35 md:h-9 md:w-9">
              <Play
                className="ml-0.5 h-3.5 w-3.5 text-[#F5F0E6] md:h-4 md:w-4"
                fill="currentColor"
              />
            </div>
          </div>
        )}

        {isActive && (
          <div className="absolute top-3 left-3 z-20 flex items-center gap-2">
            <div className="pointer-events-none hidden h-8 w-8 items-center justify-center rounded-full bg-[#F2F0EB]/25 backdrop-blur-md ring-1 ring-[#F2F0EB]/35 opacity-0 group-hover:flex group-hover:opacity-100 md:h-9 md:w-9">
              <Pause className="h-3.5 w-3.5 text-[#F5F0E6] md:h-4 md:w-4" fill="currentColor" />
            </div>
            <button
              type="button"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#3d3830]/55 backdrop-blur-md ring-1 ring-[#F2F0EB]/20 md:h-9 md:w-9"
              onClick={(e) => {
                e.stopPropagation()
                onToggleMute()
              }}
            >
              {isMuted ? (
                <VolumeX className="h-3.5 w-3.5 text-[#F5F0E6] md:h-4 md:w-4" />
              ) : (
                <Volume2 className="h-3.5 w-3.5 text-[#F5F0E6] md:h-4 md:w-4" />
              )}
            </button>
          </div>
        )}

        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 px-4 pb-5 pt-8">
          <p className="text-[1.35rem] leading-[1.15] font-semibold text-[#F5F0E6] md:text-[1.45rem]">
            {reel.caption.map((part, i) => (
              <span
                key={`${part.text}-${i}`}
                className={
                  part.accent
                    ? `font-serif font-medium text-[#E8D5A8] ${part.italic ? 'italic' : ''}`
                    : part.italic
                      ? 'italic'
                      : ''
                }
              >
                {part.text}
              </span>
            ))}
          </p>
          {reel.underline ? (
            <span className="mt-3 block h-[3px] w-10 rounded-full bg-[#E8D5A8]" />
          ) : null}
        </div>
      </div>
    </div>
  )
}
