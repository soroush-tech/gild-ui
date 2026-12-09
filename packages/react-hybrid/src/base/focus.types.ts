import type { KeyboardEvent } from 'react'

// The declaration of the seam of the keyboard, the focus it moves and the keys it acts on: its web file
// and its `.native` file are both annotated with these types. A phone's focus is the screen reader's,
// which moves by its own gestures, and its views report no keys, so all of it is the web's alone.

/** The keys that move the focus among the items of a group, each a list of `event.key` values. */
export interface RovingKeys {
  /** To the next item, round from the last to the first. Default: `['ArrowDown']`. */
  next?: readonly string[]
  /** To the item before, round from the first to the last. Default: `['ArrowUp']`. */
  previous?: readonly string[]
  /** To the first item. Default: `['Home']`. */
  first?: readonly string[]
  /** To the last item. Default: `['End']`. */
  last?: readonly string[]
  /**
   * `next` and `previous` swap where the group lays out right to left (its nearest `dir`), as the
   * arrows along a row do. Default: `false`.
   */
  isMirrored?: boolean
}

/** What the element that takes the keys is given: its key handler on the web, nothing on a phone. */
export interface KeyBinding {
  onKeyDown?: (event: KeyboardEvent<HTMLElement>) => void
}

/**
 * The keys of a group move the focus among its items, the elements inside it that `selector` matches
 * (`'button[data-accordion-summary]:not(:disabled)'`): on the web, from the item that has the focus,
 * and a key on anything else is that element's own; on a phone, nothing.
 */
export type UseRovingFocus = (selector: string, keys?: RovingKeys) => KeyBinding

/**
 * Moves the focus to the first element inside `element` (what a `ref` of a base element holds) that a
 * keyboard can reach (a link, a button, an element with `tabIndex`), on the web; nothing on a phone.
 */
export type FocusFirstIn = (element: unknown) => void

/**
 * What each key does, by `event.key` (`'Backspace'`, `'Delete'`). The key is held back from the browser
 * once its action has run, unless the action returns `false`: the key was not its (pressed on an element
 * it does not act on), and the browser keeps it.
 */
export type KeyActions = Readonly<
  Partial<Record<string, (event: KeyboardEvent<HTMLElement>) => false | void>>
>

/**
 * The keys an element acts on, while it or an element inside it has the keyboard's focus: on the web, a
 * key of `actions` does its action and is held back from the browser, unless the action returns
 * `false`; on a phone, nothing (its views report no keys, and the screen reader acts by its own
 * gestures).
 */
export type UseKeyActions = (actions: KeyActions) => KeyBinding
