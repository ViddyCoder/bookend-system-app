import { useEffect, useState } from 'react'

const PREFIX = 'bookend:'

// Like useState, but the value is saved to localStorage and restored on reload.
export function usePersistentState(key, initialValue) {
  const storageKey = PREFIX + key

  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey)
      return saved === null ? initialValue : JSON.parse(saved)
    } catch {
      return initialValue // storage unavailable or value corrupt
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(value))
    } catch {
      // storage full or blocked (e.g. some private-browsing modes): just don't save
    }
  }, [storageKey, value])

  return [value, setValue]
}
