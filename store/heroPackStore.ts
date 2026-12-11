import { create } from 'zustand'

interface HeroPackStore {
  slug: string | null
  nonce: number
  select: (slug: string) => void
}

export const useHeroPackStore = create<HeroPackStore>((set) => ({
  slug: null,
  nonce: 0,
  select: (slug) => set((state) => ({ slug, nonce: state.nonce + 1 })),
}))
