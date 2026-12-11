type Listener = () => void

const listeners = new Set<Listener>()
let lastCelebratedAt = 0
const COOLDOWN_MS = 4000

export function celebrateCombo() {
  const now = Date.now()
  if (now - lastCelebratedAt < COOLDOWN_MS) return
  lastCelebratedAt = now
  listeners.forEach((listener) => listener())
}

export function onCelebrateCombo(listener: Listener) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
