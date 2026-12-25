import type { KeyboardEvent, MouseEvent, ReactNode, RefObject, SyntheticEvent } from 'react'
import type { MenuCloseReason, MenuStep } from '@gild-ui/shared/props/Menu'
import type { PopoverPosition } from '@gild-ui/shared/props/Popover'
import type { Theme } from '@gild-ui/shared/theme/themes'
import type { Base } from './types'

// The declaration of the seam of a menu: what its keys, its focus and its layer are on each platform.
// Its web file and its `.native` file are both annotated with these types. The web's menu is worked by
// the keyboard and the pointer, and its list sits in place in the page; a phone's by a finger, and its
// list is drawn over the screens, closed by a press beside it or the back button.

/** A key handler of the web. */
type KeyHandler = (event: KeyboardEvent<HTMLElement>) => void

/** Closes a menu (or a submenu), with why. */
export type MenuClose = (event: SyntheticEvent, reason: MenuCloseReason) => void

/** The props of `MenuLayer`. */
export interface MenuLayerProps {
  /** The layer of `theme.zOrder` the list is drawn on, on a phone. */
  layer: keyof Theme['zOrder']
  /** Called on a phone: with `'blur'` on a press beside the list, with `'escapeKey'` on the back button and the screen reader's escape. */
  onClose: MenuClose
  /** The list's surface. */
  children?: ReactNode
}

/**
 * Where a menu's list is drawn. On the web, in place, inside the menu's own box: the list is fixed in
 * the window, and focus leaving the box closes the menu. On a phone, over the screens (the
 * `PortalHost`), on its layer, over a see-through backdrop whose press closes it, as the back button
 * does (the list opened last first).
 */
export type MenuLayerComponent = Base<MenuLayerProps>

/** What the keys of a menu's surface do. */
export interface MenuSurfaceKeysOptions {
  /** Called with `'escapeKey'` on Escape. */
  onClose: MenuClose
  /** Called with the step of Left or Right (swapped right to left), when given. */
  onStep?: (step: MenuStep) => void
  /** The app's handler, after the menu's. */
  onKeyDown?: KeyHandler
}

/** The keys of a menu's surface: Escape closes, Left and Right step, on the web; nothing on a phone. */
export type UseMenuSurfaceKeys = (options: MenuSurfaceKeysOptions) => { onKeyDown?: KeyHandler }

/**
 * What the box around a menu's trigger is given: on the web, its `onBlur`; nothing on a phone. A blur
 * while `isReturningFocus` is set is the menu's own close giving the focus back, not a blur.
 */
export type UseMenuFocusLeave = (
  isOpen: boolean,
  onClose: MenuClose,
  isReturningFocus?: { readonly current: boolean }
) => { onBlur?: (event: SyntheticEvent) => void }

/** What the keys of a menu's trigger do. */
export interface MenuTriggerKeysOptions {
  isOpen: boolean
  /** Opens the menu. */
  onOpen: () => void
  /** The trigger's own handler, first. */
  onKeyDown?: KeyHandler
}

/** The keys of a closed menu's trigger: Down and Up open it, on the web; nothing on a phone. */
export type UseMenuTriggerKeys = (options: MenuTriggerKeysOptions) => { onKeyDown?: KeyHandler }

/** How a context menu's target opens it. */
export interface ContextPressOptions {
  /** Whether the target opens it: not while the app does (`isOpen`). */
  isEnabled: boolean
  /** The target's own props: its own handlers run first. */
  own: Readonly<Record<string, unknown>>
  /** Called with the point of the window to open at. */
  onPress: (point: PopoverPosition) => void
}

/**
 * The handlers of a context menu's target: on the web the right click (at the pointer) and the
 * context-menu key or Shift+F10 (at the focused element's start corner), the browser's own menu held
 * back; on a phone a long press, where the finger is.
 */
export type UseContextPress = (options: ContextPressOptions) => Record<string, unknown>

/**
 * Where a menu opens from a press of the button that opens it (an `onClick`'s event): on the web at the
 * button's bottom start corner, on a phone where the finger is (`pageX`, `pageY`).
 */
export type PressPoint = (event: MouseEvent<HTMLElement>) => PopoverPosition

/** Moves the keyboard's focus to a node (what a `ref` holds), on the web; nothing on a phone. */
export type FocusNode = (node: unknown) => void

/** The node that has the keyboard's focus, on the web; `null` on a phone. */
export type FocusedNode = () => unknown

/** What the keys of a list of rows do. */
export interface MenuListKeysOptions {
  /** Carries the arrow keys past the last row to the first, and back. */
  shouldWrap: boolean
  /** Focuses the checked row, or the first enabled one, as it mounts. */
  shouldAutoFocus: boolean
  /** The app's handler, first: preventing a key keeps it from the list. */
  onKeyDown?: KeyHandler
}

/**
 * The props of a `role="menu"` list: on the web its ref, `tabIndex={-1}` and the keys (the arrows,
 * Home, End and type-ahead move the focus among its own rows, a submenu's rows left to it); nothing on a
 * phone, whose screen reader moves by its own gestures.
 */
export type UseMenuListKeys = (options: MenuListKeysOptions) => Record<string, unknown>

/** A row's submenu, as the row's keys and focus open and close it. */
export interface MenuRowSubmenu {
  /** Whether the row has a submenu it can open. */
  isEnabled: boolean
  isOpen: boolean
  /** The id of the submenu's list. */
  listId: string
  onOpen: () => void
  onClose: () => void
}

/** What a row of a list reads. */
export interface MenuRowOptions {
  /** The row's element. */
  rowRef: RefObject<unknown>
  /** Whether it is a menu's row; else a `Select`'s option, which leaves the focus where it is. */
  isMenu: boolean
  disabled: boolean
  /** Focuses the row as it mounts, and when it turns on. */
  autoFocus: boolean
  className?: string
  /** A class the row takes while it has the keyboard's focus. */
  focusVisibleClassName?: string
  submenu: MenuRowSubmenu
}

/** What a row is given. */
export interface MenuRowBinding {
  /** The row's class names: its own, and `focusVisibleClassName` while the keyboard focuses it. */
  className?: string
  /** The row's props: on the web its `tabIndex`, focus and keys. */
  rowProps: Record<string, unknown>
  /** The props of the entry that holds a row and its submenu: on the web its keys and `onBlur`. */
  entryProps: Record<string, unknown>
}

/**
 * A row of a list. On the web it takes the focus (`tabIndex={-1}`), the pointer moving the focus as it
 * goes; its submenu opens while it has the focus, the inward key, Enter or Space going into it and the
 * outward key or Escape coming back, and closes as the focus leaves them; a `Select`'s option leaves the
 * focus where it is. On a phone, nothing: a finger presses the row it wants.
 */
export type UseMenuRow = (options: MenuRowOptions) => MenuRowBinding
