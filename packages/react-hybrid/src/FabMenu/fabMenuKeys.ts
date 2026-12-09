'use client'

import type { KeyboardEvent } from 'react'
import type { FabMenuDirection } from '@gild-ui/shared/props/FabMenu'
import { fabMenuDrawn, fabMenuFocusTarget, fabMenuKeyAction } from '@gild-ui/shared/styles/FabMenu'
import { focusNode, useKeyActions, type KeyActions, type KeyBinding } from '../base'
import type { FabMenuCloseOptions } from './FabMenuContext'

type KeyEvent = KeyboardEvent<HTMLElement>

/** What the keys of a menu act on. */
export interface FabMenuKeysOptions {
  isOpen: boolean
  /** The direction the actions are drawn in, in the direction the page reads in. */
  direction: FabMenuDirection
  /** Whether the page reads right to left: a row's arrows swap. */
  isRtl: boolean
  /** The actions' elements by their place; `null` for one the keys pass over. */
  items: { readonly current: readonly unknown[] }
  /** The trigger's element. */
  trigger: { readonly current: unknown }
  open: (event: KeyEvent) => void
  close: (event: KeyEvent, options: FabMenuCloseOptions) => void
}

/** The keys a menu may act on: Escape, the arrows, Home and End. */
const KEYS = ['Escape', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End']

/**
 * The keys of a menu, as it is now: closed, an arrow of the axis its actions are drawn on opens it; open,
 * Escape closes it and gives the focus back to the trigger, and the arrows of that axis, Home and End
 * walk the actions and the trigger in the order they are drawn, from the one the key was pressed on. A
 * key of no use now is not the menu's, nor a walking key pressed on what is none of the drawn parts.
 */
export function fabMenuKeyActions({
  isOpen,
  direction,
  isRtl,
  items,
  trigger,
  open,
  close,
}: FabMenuKeysOptions): KeyActions {
  const actions = {
    open,
    close: (event: KeyEvent) => close(event, { returnFocus: true }),
    walk: (event: KeyEvent) => {
      const reached = items.current.filter((item) => item != null)
      const drawn = fabMenuDrawn(reached, trigger.current, direction)
      const at = drawn.indexOf(event.target)
      // Pressed on an element of the app's inside the menu (a field), the key is the element's.
      if (at === -1) return false
      const last = drawn.length - 1
      focusNode(drawn[fabMenuFocusTarget(event.key, { direction, isRtl, at, last })])
    },
  }
  return Object.fromEntries(
    KEYS.flatMap((key) => {
      const action = fabMenuKeyAction(key, { isOpen, direction })
      return action === undefined ? [] : [[key, actions[action]]]
    })
  )
}

/** The keys of a menu (`fabMenuKeyActions`) on the element that takes them: on the web; none on a phone. */
export const useFabMenuKeys = (options: FabMenuKeysOptions): KeyBinding =>
  useKeyActions(fabMenuKeyActions(options))
