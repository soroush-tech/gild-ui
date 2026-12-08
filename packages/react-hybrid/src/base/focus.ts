import { useCallback, type KeyboardEvent } from 'react'
import { isRtl } from '@gild-ui/shared/dom/isRtl'
import type { FocusFirstIn, RovingKeys, UseKeyActions, UseRovingFocus } from './focus.types'

type Steps = Required<Omit<RovingKeys, 'isMirrored'>>

/** The keys of a vertical group: the arrows down and up, Home and End. */
const VERTICAL: Steps = {
  next: ['ArrowDown'],
  previous: ['ArrowUp'],
  first: ['Home'],
  last: ['End'],
}

/** The item a key moves to from the one at `from`, round the ends; `undefined` for a key that moves nothing. */
const targetOf = <T>(items: readonly T[], from: number, key: string, keys: Steps) => {
  if (keys.first.includes(key)) return items[0]
  if (keys.last.includes(key)) return items.at(-1)
  if (keys.next.includes(key)) return items[(from + 1) % items.length]
  if (keys.previous.includes(key)) return items[(from - 1 + items.length) % items.length]
  return undefined
}

/**
 * The keys move the focus among the items of the group, the elements inside it `selector` matches, from
 * the one that has it: a key on anything else (a button in an item's content) is that element's own.
 */
export const useRovingFocus: UseRovingFocus = (selector, keys) => {
  const { next, previous, first, last, isMirrored = false } = { ...VERTICAL, ...keys }
  const onKeyDown = useCallback(
    (event: KeyboardEvent<HTMLElement>) => {
      const items = [...event.currentTarget.querySelectorAll<HTMLElement>(selector)]
      const from = items.indexOf(event.target as HTMLElement)
      if (from === -1) return
      // Right to left, the row runs the other way: its arrows swap.
      const isSwapped = isMirrored && isRtl(event.currentTarget)
      const steps = isSwapped
        ? { next: previous, previous: next, first, last }
        : { next, previous, first, last }
      const target = targetOf(items, from, event.key, steps)
      if (target === undefined) return
      event.preventDefault()
      target.focus()
    },
    [selector, next, previous, first, last, isMirrored]
  )
  return { onKeyDown }
}

/** What a keyboard can reach. */
const FOCUSABLE = 'a[href],button,[tabindex]'

/** Moves the focus to the first element inside `element` that a keyboard can reach, if any. */
export const focusFirstIn: FocusFirstIn = (element) => {
  ;(element as HTMLElement | null)?.querySelector<HTMLElement>(FOCUSABLE)?.focus()
}

/** A key of `actions` does its action, and is held back from the browser unless the action returned `false`. */
export const useKeyActions: UseKeyActions = (actions) => ({
  onKeyDown: (event) => {
    const action = actions[event.key]
    if (action !== undefined && action(event) !== false) event.preventDefault()
  },
})
