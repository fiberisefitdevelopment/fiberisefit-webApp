export type ComboCelebration = {
  code: string
  detail: string
}

type Listener = (offer: ComboCelebration) => void

const listeners = new Set<Listener>()
let lastCelebratedAt = 0
const COOLDOWN_MS = 4000

const DEFAULT_OFFER: ComboCelebration = {
  code: 'FITCOMBO',
  detail: 'Extra 5% off on 2 starter packs',
}

export function celebrateCombo(offer: ComboCelebration = DEFAULT_OFFER) {
  const now = Date.now()
  if (now - lastCelebratedAt < COOLDOWN_MS) return
  lastCelebratedAt = now
  listeners.forEach((listener) => listener(offer))
}

export function onCelebrateCombo(listener: Listener) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
