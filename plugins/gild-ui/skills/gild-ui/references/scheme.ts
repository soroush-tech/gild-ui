import { useSyncExternalStore } from 'react'

// The theme the visitor chose, kept in localStorage. The server never knows it: `useScheme` gives
// the default on the server and while hydrating, then the stored one.
type Scheme = 'light' | 'dark'
const key = 'scheme'
const listeners = new Set<() => void>()

const read = (): Scheme => {
  try {
    return localStorage.getItem(key) === 'dark' ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

export function setScheme(scheme: Scheme) {
  try {
    localStorage.setItem(key, scheme)
  } catch {
    // Private mode: the choice is lost with the page.
  }
  for (const listener of listeners) listener()
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const useScheme = (): Scheme => useSyncExternalStore(subscribe, read, () => 'light')
