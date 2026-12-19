// Which Shopify products include a nutritionist consultation.
// Product IDs read from the Shopify Admin API on 2026-12-19. All variants count.
// When a new pack product is created, add its product ID here.

export type PackKey = 'transformation' | 'ultimate' | 'elite'

export const PACKS: Record<PackKey, { label: string; days: number; rank: number }> = {
  transformation: { label: '30-day Transformation Pack', days: 30, rank: 1 },
  ultimate: { label: '90-day Ultimate Pack', days: 90, rank: 2 },
  elite: { label: '120-day Elite Pack', days: 120, rank: 3 },
}

const PRODUCT_PACKS: Record<string, PackKey> = {
  // Transformation (30 days) — 1 session per unit
  '10283632427283': 'transformation', // transformation-pack
  '10454310781203': 'transformation', // transformation-pack-pd
  '10466280997139': 'transformation', // transformation-pack-1
  '15391334596883': 'transformation', // transformation-pack-discount
  // Ultimate (90 days) — 3 sessions
  '15385220350227': 'ultimate', // ultimate-pack
  '15432226898195': 'ultimate', // ultimate-pack-discount
  '15539528270099': 'ultimate', // ultimate-pack-4999
  // Elite (120 days) — 3 sessions
  '10454311239955': 'elite', // elite-pack
  '15391334269203': 'elite', // elite-pack-discount
  '15539530367251': 'elite', // elite-pack-4999
}

const ULTIMATE_SESSIONS = 3
const ELITE_SESSIONS = 3

/** Fallback for a pack product created after this list was written. */
function packFromTitle(title: string): PackKey | null {
  if (/elite\s*pack/i.test(title)) return 'elite'
  if (/ultimate\s*pack/i.test(title)) return 'ultimate'
  if (/transformation\s*pack/i.test(title)) return 'transformation'
  return null
}

interface LineItemLike {
  product_id?: number | string | null
  title?: string | null
  quantity?: number | null
}

export interface Eligibility {
  pack: PackKey
  sessions: number
}

export function consultationEligibility(lineItems: LineItemLike[] = []): Eligibility | null {
  let transformationQty = 0
  let hasUltimate = false
  let hasElite = false

  for (const item of lineItems) {
    const productId = item.product_id == null ? '' : String(item.product_id)
    let pack: PackKey | null = PRODUCT_PACKS[productId] ?? null
    if (!pack) {
      pack = packFromTitle(item.title || '')
      if (pack) {
        console.warn(
          `[Consultation] Product ${productId || '(none)'} "${item.title}" matched as ${pack} by title only. Add its ID to lib/consultation/eligibility.ts.`
        )
      }
    }
    const qty = Math.max(1, Number(item.quantity) || 1)
    if (pack === 'transformation') transformationQty += qty
    if (pack === 'ultimate') hasUltimate = true
    if (pack === 'elite') hasElite = true
  }

  // Mixed orders are not expected; if one arrives the sessions add up.
  const sessions =
    transformationQty + (hasUltimate ? ULTIMATE_SESSIONS : 0) + (hasElite ? ELITE_SESSIONS : 0)
  if (sessions === 0) return null

  const pack: PackKey = hasElite ? 'elite' : hasUltimate ? 'ultimate' : 'transformation'
  return { pack, sessions }
}
