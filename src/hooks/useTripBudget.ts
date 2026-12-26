import { useState } from 'react'
import { parseBudget, setAmount, type Currency, type TripBudget } from '@/lib/tripBudget'

function read(key: string) {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

/** Mount with a key per trip: the stored budget is read once. */
export function useTripBudget(storageKey: string) {
  const [budget, setBudget] = useState<TripBudget>(() => parseBudget(read(storageKey)))
  const [kept, setKept] = useState(true)

  function save(next: TripBudget) {
    setBudget(next)
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
      setKept(true)
    } catch {
      setKept(false)
    }
  }

  return {
    budget,
    /** False when the browser refused to store the figures. */
    kept,
    setAmount: (key: string, value: string) => save(setAmount(budget, key, value)),
    setCurrency: (currency: Currency) => save({ ...budget, currency }),
  }
}

export type TripBudgetState = ReturnType<typeof useTripBudget>
