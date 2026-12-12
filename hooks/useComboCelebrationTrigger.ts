import { useEffect, useRef } from 'react'
import { celebrateCombo, type ComboCelebration } from '@/lib/combo-celebration'

export function useComboCelebrationTrigger(eligible: boolean, offer?: ComboCelebration) {
  const previous = useRef(eligible)
  const offerRef = useRef(offer)
  offerRef.current = offer

  useEffect(() => {
    if (eligible && !previous.current) celebrateCombo(offerRef.current)
    previous.current = eligible
  }, [eligible])
}
