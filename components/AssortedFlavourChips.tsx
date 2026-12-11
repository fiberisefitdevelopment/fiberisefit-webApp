const FLAVOURS = ['Watermelon', 'Lime n Lemon', 'Unflavoured'] as const

const OFFER_FLAVOURS = [
  { name: 'Watermelon', mark: '🍉' },
  { name: 'Lime & Lemon', mark: '🍋' },
  { name: 'Unflavoured', mark: '💧' },
] as const

export default function AssortedFlavourChips({
  variant = 'default',
}: {
  variant?: 'default' | 'offer'
}) {
  if (variant === 'offer') {
    return (
      <div className="space-y-2">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#5C5C5C]">
          Assorted flavours included
        </p>
        <ul className="flex flex-wrap gap-2" aria-label="Assorted flavours included">
          {OFFER_FLAVOURS.map((flavour) => (
            <li
              key={flavour.name}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E4E4E4] bg-white px-3 py-1.5 text-[12px] font-medium text-[#171717]"
            >
              <span aria-hidden>{flavour.mark}</span>
              {flavour.name}
            </li>
          ))}
        </ul>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0F1C21]/55">
        Included in every pack
      </p>
      <ul className="flex flex-wrap gap-2" aria-label="Available flavours">
        {FLAVOURS.map((flavour) => (
          <li
            key={flavour}
            className="rounded-full border border-[#366F55] bg-white px-3 py-1 text-xs font-medium text-[#0F1C21]"
          >
            {flavour}
          </li>
        ))}
      </ul>
    </div>
  )
}
