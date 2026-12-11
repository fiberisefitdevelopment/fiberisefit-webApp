export const STARTER_COMBO_CODE = 'FITCOMBO'
export const STARTER_COMBO_MIN_QTY = 2
export const STARTER_COMBO_PERCENT = 5

const STARTER_VARIANT_TOKEN = '67627887427859'

export function isStarterPackLine(item: {
  id?: string
  variantId?: string
  handle?: string
  title?: string
}) {
  const ids = [item.id, item.variantId].filter(Boolean).join(' ')
  if (ids.includes(STARTER_VARIANT_TOKEN)) return true
  if ((item.handle || '').toLowerCase() === 'starter-pack') return true
  return (item.title || '').toLowerCase().includes('starter pack')
}

export function starterPackQuantity(
  items: Array<{
    id?: string
    variantId?: string
    handle?: string
    title?: string
    quantity?: number
  }>
) {
  return items.reduce((total, item) => {
    if (!isStarterPackLine(item)) return total
    return total + (Number(item.quantity) || 0)
  }, 0)
}

export function fitComboCodeFor(
  items: Array<{
    id?: string
    variantId?: string
    handle?: string
    title?: string
    quantity?: number
  }>
) {
  return starterPackQuantity(items) >= STARTER_COMBO_MIN_QTY ? STARTER_COMBO_CODE : undefined
}
