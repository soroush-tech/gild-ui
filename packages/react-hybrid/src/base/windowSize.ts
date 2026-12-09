import { useSyncExternalStore } from 'react'
import type { UseWindowSize, WindowSize } from './windowSize.types'

const NO_WINDOW: WindowSize = { width: 0, height: 0 }
// The last size read, given again while the window keeps it, so a render reads the same object.
let last = NO_WINDOW

const read = () => {
  const { innerWidth: width, innerHeight: height } = window
  if (width !== last.width || height !== last.height) last = { width, height }
  return last
}

const subscribe = (onChange: () => void) => {
  window.addEventListener('resize', onChange)
  return () => window.removeEventListener('resize', onChange)
}

const readServer = () => NO_WINDOW

/** The size of the window on the web, in pixels, followed as it is resized; `0` by `0` on a server and while hydrating. */
export const useWindowSize: UseWindowSize = () => useSyncExternalStore(subscribe, read, readServer)
