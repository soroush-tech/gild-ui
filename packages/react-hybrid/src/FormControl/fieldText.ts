import { Children, useEffect, type ReactNode } from 'react'

/** The text of `children` when it is plain text (strings and numbers), else none. */
const plainText = (children: ReactNode): string | undefined => {
  const parts = Children.toArray(children)
  return parts.length > 0 && parts.every((part) => typeof part !== 'object')
    ? parts.join('')
    : undefined
}

/**
 * Registers the plain text of a label or a helper text with its FormControl while it is rendered: a
 * phone's screen reader reads it with the control, as it has no `<label for>` and no `aria-describedby`.
 */
export function useFieldText(
  register: ((text: string | undefined) => void) | undefined,
  children: ReactNode
) {
  const text = plainText(children)
  useEffect(() => {
    if (!register || text === undefined) return undefined
    register(text)
    return () => register(undefined)
  }, [register, text])
}
