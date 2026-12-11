import { useEffect, useRef } from 'react'
import { celebrateCombo } from '@/lib/combo-celebration'

export function useComboCelebrationTrigger(eligible: boolean) {
  const previous = useRef(eligible)

  useEffect(() => {
    if (eligible && !previous.current) celebrateCombo()
    previous.current = eligible
  }, [eligible])
}
