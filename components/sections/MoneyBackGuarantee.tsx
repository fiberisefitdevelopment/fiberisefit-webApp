const STEPS = [
  {
    title: 'Try it for 7 days',
    icon: '/icons/moneyback/sachet.png',
    body: 'Start with the FYBER 7 day trial pack.',
  },
  {
    title: 'Feel the difference',
    icon: '/icons/moneyback/difference.png',
    body: 'You notice better craving control and reduced bloating.',
  },
  {
    title: '100% money back',
    icon: '/icons/moneyback/refund.png',
    body: 'Get a full refund. No questions asked, if not satisfied.',
  },
] as const

function GuaranteeIcon({ src }: { src: string }) {
  return (
    <span
      className="block h-full w-full bg-[#187254]"
      style={{
        WebkitMaskImage: `url("${src}")`,
        maskImage: `url("${src}")`,
        WebkitMaskRepeat: 'no-repeat',
        maskRepeat: 'no-repeat',
        WebkitMaskPosition: 'center',
        maskPosition: 'center',
        WebkitMaskSize: 'contain',
        maskSize: 'contain',
      }}
      aria-hidden
    />
  )
}

type MoneyBackGuaranteeProps = {
  compact?: boolean
  variant?: 'steps' | 'solid'
}

export default function MoneyBackGuarantee({
  compact = false,
  variant = 'steps',
}: MoneyBackGuaranteeProps) {
  if (variant === 'solid') {
    return (
      <section
        className="flex w-full items-center justify-center bg-[#187254] px-5 py-8 text-center sm:px-8 sm:py-9 md:px-6 md:py-7 lg:py-8"
        aria-label="100% money-back guarantee"
      >
        <div className="mx-auto max-w-xl">
          <h2 className="text-[1.55rem] font-bold leading-[1.15] tracking-tight text-white sm:text-[1.85rem] md:text-[1.7rem] lg:text-[1.85rem]">
            100% Money Back
            <br />
            Guaranteed
          </h2>
          <p className="mt-3 text-[13px] font-normal text-white/90 sm:mt-3.5 sm:text-sm">
            If you don&apos;t feel the difference
          </p>
          <p className="mt-1.5 text-[13px] leading-relaxed text-white/90 sm:text-sm">
            Just mail us within 7 days of delivery on{' '}
            <a
              href="mailto:support@fiberisefit.com"
              className="font-medium text-white underline decoration-white/70 underline-offset-4 hover:decoration-white"
            >
              support@fiberisefit.com
            </a>
          </p>
        </div>
      </section>
    )
  }

  return (
    <section
      className={`w-full bg-[#f4f1e8] px-4 py-8 sm:px-6 sm:py-10 ${compact ? 'lg:px-5 lg:py-5' : 'lg:px-8'}`}
      aria-label="100% money-back guarantee"
    >
      <h2 className={`text-center font-bold uppercase tracking-[0.12em] text-[#187254] ${compact ? 'text-base sm:text-lg lg:text-lg' : 'text-lg sm:text-xl md:text-2xl lg:text-3xl'}`}>
        100% Money-Back Guarantee
      </h2>
      <div className={`mx-auto grid w-full max-w-7xl grid-cols-[1fr_auto_1fr_auto_1fr] items-center justify-items-center ${compact ? 'mt-4 grid-rows-[auto_2.75rem_auto] gap-x-2 gap-y-2 sm:grid-rows-[auto_3rem_auto] lg:mt-3 lg:grid-rows-[auto_2.75rem_auto] lg:gap-x-3 lg:gap-y-1.5' : 'mt-8 grid-rows-[auto_3.75rem_auto] gap-x-2 gap-y-3 sm:grid-rows-[auto_4.5rem_auto] sm:gap-x-4 sm:gap-y-4 md:grid-rows-[auto_5.5rem_auto] md:gap-x-8 lg:mt-10 lg:grid-rows-[auto_6.5rem_auto] lg:gap-x-12'}`}>
        {STEPS.map((step, index) => {
          const column = index * 2 + 1
          return (
            <div key={step.title} className="contents">
              <p
                className={`flex w-full max-w-xs items-end justify-center px-1 text-center font-semibold uppercase leading-tight tracking-[0.12em] text-[#187254] ${compact ? 'h-7 text-[10px] sm:h-8 sm:text-[11px] lg:h-auto lg:text-xs' : 'h-8 text-[10px] sm:h-9 sm:text-xs md:text-sm'}`}
                style={{ gridColumn: column, gridRow: 1 }}
              >
                {step.title}
              </p>
              <div
                className={`flex h-full items-center justify-center ${compact ? 'w-9 sm:w-10' : 'w-11 sm:w-14 md:w-16'}`}
                style={{ gridColumn: column, gridRow: 2 }}
              >
                <GuaranteeIcon src={step.icon} />
              </div>
              <p
                className={`flex w-full max-w-xs items-start justify-center px-2 text-center leading-snug text-[#187254] ${compact ? 'min-h-0 text-[11px] sm:text-xs lg:text-[13px] lg:leading-snug' : 'min-h-[3.5rem] text-[11px] sm:min-h-[4rem] sm:text-sm md:max-w-sm md:text-base'}`}
                style={{ gridColumn: column, gridRow: 3 }}
              >
                {step.body}
              </p>
              {index < STEPS.length - 1 ? (
                <span
                  className={`flex h-full items-center font-light leading-none text-[#187254] ${compact ? 'text-base sm:text-lg lg:text-xl' : 'text-lg sm:text-2xl md:text-4xl'}`}
                  style={{ gridColumn: column + 1, gridRow: 2 }}
                  aria-hidden
                >
                  ›
                </span>
              ) : null}
            </div>
          )
        })}
      </div>
      <p className={`text-center text-[10px] text-gray-500 sm:text-xs ${compact ? 'mt-4 lg:mt-3' : 'mt-8'}`}>
        *Email us at{' '}
        <a href="mailto:support@fiberisefit.com" className="underline underline-offset-2">
          support@fiberisefit.com
        </a>{' '}
        within 7 days of ordering.
      </p>
    </section>
  )
}
