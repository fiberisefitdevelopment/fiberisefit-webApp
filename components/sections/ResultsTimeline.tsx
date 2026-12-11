const STEPS = [
  {
    value: '60',
    unit: 'minutes',
    lines: ['Cravings', 'Disappears'],
    icon: '/icons/timeline/cravings.png',
  },
  {
    value: '24',
    unit: 'hours',
    lines: ['Lighter', 'Mornings'],
    icon: '/icons/timeline/mornings.png',
  },
  {
    value: '7',
    unit: 'days',
    lines: ['Bye Bye', 'Bloating'],
    icon: '/icons/timeline/bloating.png',
  },
  {
    value: '30',
    unit: 'days',
    lines: ['Weight', 'Drops'],
    icon: '/icons/timeline/weight.png',
  },
] as const

const RESULTS_MOBILE =
  'https://cdn.shopify.com/s/files/1/0959/3680/7187/files/Frame_21.png?v=1796981319'
const RESULTS_DESKTOP =
  'https://cdn.shopify.com/s/files/1/0959/3680/7187/files/Firefly_creative_upsampler_v1_1.jpg?v=1796981319'

type ResultsTimelineProps = {
  compact?: boolean
  variant?: 'steps' | 'image'
}

export default function ResultsTimeline({
  compact = false,
  variant = 'steps',
}: ResultsTimelineProps) {
  if (variant === 'image') {
    return (
      <section className="w-full bg-[#F6EFE4] py-0" aria-label="Measurable results from day 1">
        <h2 className="sr-only">Measurable Results from Day 1</h2>
        <picture>
          <source media="(max-width: 767px)" srcSet={RESULTS_MOBILE} width={941} height={1672} />
          <source media="(min-width: 768px)" srcSet={RESULTS_DESKTOP} width={3478} height={1531} />
          <img
            src={RESULTS_DESKTOP}
            alt="Measurable results from day 1: cravings ease in 60 minutes, lighter mornings in 24 hours, less bloating in 7 days, and weight drops in 30 days."
            width={3478}
            height={1531}
            sizes="100vw"
            className="mx-auto block h-auto w-full max-w-[3478px] object-contain object-center"
            decoding="async"
            draggable={false}
          />
        </picture>
      </section>
    )
  }

  return (
    <section
      className={`w-full bg-[#187254] ${compact ? 'px-4 py-6 sm:px-6 sm:py-7 lg:px-6 lg:py-6' : 'px-4 py-10 sm:px-8 sm:py-12 md:px-10 md:py-14'}`}
      aria-label="Measurable results from day 1"
    >
      <h2 className={`whitespace-nowrap text-center font-medium uppercase text-white ${compact ? 'mb-4 text-[12px] tracking-[0.14em] sm:mb-5 sm:text-sm lg:mb-4 lg:text-sm lg:tracking-[0.16em]' : 'mb-8 text-[13px] tracking-[0.12em] sm:mb-10 sm:text-lg sm:tracking-[0.2em] md:text-xl md:tracking-[0.24em]'}`}>
        Measurable Results from Day 1
      </h2>
      <div className={`grid grid-cols-4 ${compact ? 'gap-2 lg:gap-3' : 'gap-2 sm:gap-4'}`}>
        {STEPS.map((step) => (
          <div key={step.value} className="flex flex-col items-center text-center text-white">
            <p className={`font-bold leading-none tracking-tight ${compact ? 'text-[28px] sm:text-4xl lg:text-[2rem]' : 'text-[36px] sm:text-5xl md:text-6xl'}`}>
              {step.value}
            </p>
            <p className={`font-light leading-none ${compact ? 'mt-1 text-[12px] sm:text-sm lg:text-sm' : 'mt-1.5 text-[13px] sm:mt-2 sm:text-lg md:text-xl'}`}>
              {step.unit}
            </p>
            <img
              src={step.icon}
              alt=""
              width={48}
              height={48}
              className={`object-contain mix-blend-screen ${compact ? 'mt-2 h-7 w-7 sm:mt-3 sm:h-8 sm:w-8 lg:mt-2.5 lg:h-8 lg:w-8' : 'mt-4 h-8 w-8 sm:mt-5 sm:h-10 sm:w-10 md:h-12 md:w-12'}`}
              aria-hidden
            />
            <p className={`font-medium uppercase leading-snug text-white ${compact ? 'mt-2 text-[10px] tracking-[0.1em] sm:text-xs lg:mt-2 lg:text-[11px] lg:tracking-[0.12em]' : 'mt-3 text-[11px] tracking-[0.12em] sm:mt-4 sm:text-sm sm:tracking-[0.16em] md:text-base'}`}>
              {step.lines[0]}
              <br />
              {step.lines[1]}
            </p>
          </div>
        ))}
      </div>
    </section>
  )
}
