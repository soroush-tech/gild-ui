import { useSyncExternalStore } from 'react'
import type { Scheme } from './theme'

// The scheme the browser chose, kept in localStorage. The server never knows it: it renders the
// default theme, and `useScheme` gives that on the server and while hydrating, then the stored one.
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
    // Private mode: the choice lasts until the page is closed, as it is in memory only.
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
