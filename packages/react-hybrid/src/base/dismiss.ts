import { useEffect, useRef } from 'react'
import type { DismissEvent, UseDismiss, UseOutsidePress } from './dismiss.types'

type Escape = (event: KeyboardEvent) => void

// The open overlays that close on Escape, the one opened last at the end: one listener of the document
// for all of them, which tells the last alone.
const open: { current: Escape }[] = []

const handleKeyDown = (event: KeyboardEvent) => {
  // `keyCode` 229 is a key an input method is still composing with: it is not Escape yet.
  if (event.key !== 'Escape' || event.keyCode === 229) return
  open.at(-1)!.current(event)
}

/** Calls `onPress` on a `pointerdown` anywhere outside the element `insideRef` holds. */
export const useOutsidePress: UseOutsidePress = ({ isEnabled, insideRef, onPress }) => {
  const latest = useRef(onPress)
  useEffect(() => {
    latest.current = onPress
  })
  useEffect(() => {
    if (!isEnabled) return
    const handlePointerDown = (event: PointerEvent) => {
      const inside = insideRef.current as Node | null
      if (!inside?.contains(event.target as Node)) latest.current(event)
    }
    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [isEnabled, insideRef])
}

/**
 * Escape closes the overlay opened last of those open, through one listener of the document (a key an
 * input method composes is let be); a press outside `insideRef` calls `onOutsidePress`. The layer is
 * given nothing.
 */
export const useDismiss: UseDismiss = ({ isOpen, onEscape, onOutsidePress, insideRef }) => {
  const entry = useRef<{ current: Escape }>({ current: onEscape })
  useEffect(() => {
    entry.current.current = onEscape
  })
  useEffect(() => {
    if (!isOpen) return
    const own = entry.current
    if (open.length === 0) document.addEventListener('keydown', handleKeyDown)
    open.push(own)
    return () => {
      open.splice(open.indexOf(own), 1)
      if (open.length === 0) document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])
  const fallback = useRef(null)
  useOutsidePress({
    isEnabled: isOpen && onOutsidePress !== undefined,
    insideRef: insideRef ?? fallback,
    onPress: (event: DismissEvent) => onOutsidePress!(event),
  })
  return { layerProps: {} }
}
