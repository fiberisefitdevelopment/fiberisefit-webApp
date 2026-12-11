import Image from 'next/image'

const ROWS = [
  {
    kicker: 'The lifestyle',
    title: 'More energy, more balance.',
    meaning: 'It fits your day — fewer empty calories, steadier energy, and a cleaner formula.',
    items: [
      { icons: ['/icons/Group 643.svg'], title: 'Reduces caloric intake' },
      { icons: ['/icons/Group 644.svg'], title: 'Improves energy levels' },
      { icons: ['/icons/nogmo-2.png', '/icons/vegan-2.png'], title: 'Non-GMO & vegan' },
    ],
  },
  {
    kicker: 'The health',
    title: 'Better gut support.',
    meaning: 'Hunger stays quieter while pre- and probiotics support the gut.',
    items: [
      { icons: ['/icons/Group 639.svg'], title: 'Controls hunger' },
      { icons: ['/icons/Group 640.svg'], title: 'Pre-biotic' },
      { icons: ['/icons/Group 638.svg'], title: 'Pro-biotic' },
    ],
  },
  {
    kicker: 'The science',
    title: 'A smarter formulation.',
    meaning: 'The formula is built to mobilise fat, using quality ingredients that are lab-tested.',
    items: [
      { icons: ['/icons/Group 642.svg'], title: 'Mobilises fat' },
      { icons: ['/icons/quality.png'], title: 'Quality ingredients' },
      { icons: ['/icons/lab.png'], title: 'Third-party tested' },
    ],
  },
] as const

const TRUST_PILLARS = [
  {
    icon: '/icons/lab.png',
    title: 'Third-party tested',
    copy: 'Held to independent lab standards, every batch.',
  },
  {
    icon: '/icons/quality.png',
    title: 'Quality ingredients',
    copy: 'Scientifically backed, high-grade naturals only.',
  },
  {
    icon: '/icons/nogmo-2.png',
    title: 'Non-GMO',
    copy: 'Every ingredient is evaluated and non-GMO.',
  },
  {
    icon: '/icons/vegan-2.png',
    title: 'Vegan',
    copy: '100% vegan and cruelty-free formulations.',
  },
] as const

function BenefitIcon({
  icons,
  title,
}: {
  icons: readonly string[]
  title: string
}) {
  return (
    <div className="flex flex-1 flex-col items-center justify-start px-1.5 py-3 text-center sm:px-3 md:px-6 md:py-2">
      <div className="mb-2.5 flex h-10 items-center justify-center gap-1 md:mb-3 md:h-14">
        {icons.map((src) => (
          <span key={src} className="relative h-9 w-9 shrink-0 md:h-12 md:w-12">
            <Image src={src} alt="" fill sizes="48px" className="object-contain" />
          </span>
        ))}
      </div>
      <p className="text-[10px] font-semibold uppercase leading-[1.25] tracking-[0.04em] text-[#122232] sm:text-[11px] sm:tracking-[0.08em] md:max-w-[9.5rem] md:text-xs md:tracking-[0.12em]">
        {title}
      </p>
    </div>
  )
}

function TrustHeader() {
  return (
    <div className="flex flex-col items-center text-center">
      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8a7a62] md:text-[11px]">
        The standards
      </p>
      <p className="mt-1 text-[1.3rem] font-semibold leading-tight text-[#122232] md:text-[1.75rem]">
        Certified. Clean. Tested.
      </p>
    </div>
  )
}

function TrustPillarCard({
  item,
  index,
  className = '',
}: {
  item: (typeof TRUST_PILLARS)[number]
  index: number
  className?: string
}) {
  return (
    <div
      className={`flex items-start gap-3 rounded-2xl bg-white px-3.5 py-3.5 sm:flex-col sm:items-center sm:text-center lg:rounded-none lg:bg-transparent lg:px-5 lg:py-0 ${
        index > 0 ? 'lg:border-l lg:border-[#122232]/10' : ''
      } ${className}`}
    >
      <span className="relative mt-0.5 h-9 w-9 shrink-0 md:h-11 md:w-11">
        <Image src={item.icon} alt="" fill sizes="44px" className="object-contain" />
      </span>
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#122232] md:text-[12px] md:tracking-[0.12em]">
          {item.title}
        </p>
        <p className="mt-1 text-[12px] leading-relaxed text-[#122232]/55 md:text-[13px]">{item.copy}</p>
      </div>
    </div>
  )
}

function TrustStandards() {
  return (
    <div className="overflow-hidden rounded-[24px] bg-[#F2F0EB] px-4 py-6 md:rounded-[28px] md:px-8 md:py-10">
      <div className="mb-5 md:mb-9">
        <TrustHeader />
      </div>
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0">
        {TRUST_PILLARS.map((item, index) => (
          <TrustPillarCard key={item.title} item={item} index={index} />
        ))}
      </div>
    </div>
  )
}

function DesktopRows() {
  return (
    <div className="flex flex-col gap-0">
      {ROWS.map((row, rowIndex) => (
        <div
          key={row.kicker}
          className={`grid grid-cols-[minmax(0,0.9fr)_auto_minmax(0,1.7fr)] items-center ${
            rowIndex < ROWS.length - 1 ? 'border-b border-[#122232]/12' : ''
          }`}
        >
          <div className="py-10 pr-8 text-left">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#122232]/45">
              {row.kicker}
            </p>
            <p className="mt-1 text-[2rem] font-semibold leading-tight text-[#122232]">{row.title}</p>
          </div>
          <span className="h-16 w-px bg-[#122232]/12" />
          <div className="grid grid-cols-3 items-center">
            {row.items.map((item, itemIndex) => (
              <div key={item.title} className="relative flex">
                {itemIndex > 0 ? (
                  <span className="absolute left-0 top-1/2 h-12 w-px -translate-y-1/2 bg-[#122232]/12" />
                ) : null}
                <BenefitIcon icons={item.icons} title={item.title} />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

function LayerCard({ row, index }: { row: (typeof ROWS)[number]; index: number }) {
  return (
    <article className="rounded-[1.5rem] bg-[#FAF8F4] px-4 py-6">
      <div className="mb-3 flex items-center justify-center gap-2">
        <span className="font-serif text-sm italic text-[#c9a227]">0{index + 1}</span>
        <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8a7a62]">
          {row.kicker}
        </span>
      </div>
      <p className="text-center text-[1.35rem] font-semibold leading-tight text-[#122232]">{row.title}</p>
      <p className="mx-auto mt-2.5 max-w-[18rem] text-center text-[13px] leading-relaxed text-[#122232]/58">
        {row.meaning}
      </p>
      <div className="mt-3 grid grid-cols-3">
        {row.items.map((benefit) => (
          <BenefitIcon key={benefit.title} icons={benefit.icons} title={benefit.title} />
        ))}
      </div>
    </article>
  )
}

function MobileLayers() {
  return (
    <div className="flex flex-col gap-3">
      {ROWS.map((row, index) => (
        <LayerCard key={row.kicker} row={row} index={index} />
      ))}
    </div>
  )
}

export default function VideoSection() {
  return (
    <section className="w-full bg-white">
      <div className="hidden md:block md:pb-16 md:pt-12">
        <h2 className="mb-12 px-6 text-center text-base font-semibold uppercase tracking-[0.22em] text-[#8a7a62]">
          Science meets everyday control
        </h2>
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <DesktopRows />
          <div className="mt-14">
            <TrustStandards />
          </div>
        </div>
      </div>

      <div className="px-4 pb-10 pt-8 md:hidden">
        <h2 className="text-center text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8a7a62]">
          Science meets everyday control
        </h2>
        <p className="mx-auto mt-3 max-w-[17rem] text-center text-[13px] leading-relaxed text-[#122232]/55">
          FYBER works in three layers — lifestyle, health, and science.
        </p>
        <div className="mt-5">
          <MobileLayers />
        </div>
        <div className="mt-6">
          <TrustStandards />
        </div>
      </div>
    </section>
  )
}
