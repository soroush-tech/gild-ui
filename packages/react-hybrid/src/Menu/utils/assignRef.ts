import type { ReactElement, Ref } from 'react'

/** Hands `value` to a ref of either kind - a callback, or an object - when there is one. */
export function assignRef<T>(ref: Ref<T> | undefined, value: T | null): void {
  if (typeof ref === 'function') ref(value)
  else if (ref) ref.current = value
}

/** The ref an element was given: React 19 hands it over as a prop. */
export const elementRef = <T>(element: ReactElement): Ref<T> | undefined =>
  (element.props as { ref?: Ref<T> }).ref
