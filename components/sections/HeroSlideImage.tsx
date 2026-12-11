import type { HeroSlide } from '@/lib/homepage-hero'

type HeroSlideImageProps = {
  slide: HeroSlide
  isPriority: boolean
}

/** Hero banners are served directly (no _next/image). */
export default function HeroSlideImage({ slide, isPriority }: HeroSlideImageProps) {
  return (
    <picture className="absolute inset-0 block h-full w-full">
      <source media="(max-width: 767px)" srcSet={slide.mobileImage} />
      <img
        src={slide.desktopImage}
        alt={slide.alt}
        width={1024}
        height={458}
        className={`h-full w-full object-contain object-top md:object-cover md:object-center ${
          'desktopImageClass' in slide ? slide.desktopImageClass : ''
        }`}
        style={{ width: '100%', height: '100%' }}
        loading="eager"
        fetchPriority={isPriority ? 'high' : 'low'}
        decoding={isPriority ? 'sync' : 'async'}
        draggable={false}
      />
    </picture>
  )
}
