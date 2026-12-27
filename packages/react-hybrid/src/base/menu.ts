import {
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
} from 'react'
import { isRtl } from '@gild-ui/shared/dom/isRtl'
import {
  createTypeahead,
  getMenuAutoFocusRow,
  getMenuKeyTarget,
  getMenuStep,
  getNextRow,
  getOwnRows,
  isContextMenuKey,
  isMenuOpenKey,
  menuInwardKey,
  menuOutwardKey,
} from '@gild-ui/shared/dom/menu'
import { isTooltipKeyboardFocus } from '@gild-ui/shared/dom/tooltip'
import { tabMenuPoint } from '@gild-ui/shared/dom/tabs'
import { joinMenuItemClassNames } from '@gild-ui/shared/styles/MenuItem'
import type {
  UseContextPress,
  PressPoint,
  FocusedNode,
  FocusNode,
  UseMenuFocusLeave,
  UseMenuSurfaceKeys,
  UseMenuTriggerKeys,
  UseMenuListKeys,
  UseMenuRow,
} from './menu.types'

type Own = Readonly<Record<string, ((event: never) => void) | undefined>>

/** Escape closes the menu and Left and Right step (swapped right to left); then the app's handler. */
export const useMenuSurfaceKeys: UseMenuSurfaceKeys = ({ onClose, onStep, onKeyDown }) => ({
  onKeyDown: (event) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      onClose(event, 'escapeKey')
    } else if (onStep && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
      event.preventDefault()
      onStep(getMenuStep(event.key, isRtl(event.currentTarget)))
    }
    onKeyDown?.(event)
  },
})

/**
 * The focus moving anywhere out of the box (a click elsewhere, Tab) closes the open menu, as `'blur'`;
 * but the focus a close gives back, which that close reported.
 */
export const useMenuFocusLeave: UseMenuFocusLeave = (isOpen, onClose, isReturningFocus) => ({
  onBlur: (event) => {
    const { currentTarget, relatedTarget } = event as FocusEvent<HTMLElement>
    if (isReturningFocus?.current || !isOpen) return
    if (!currentTarget.contains(relatedTarget as Node | null)) onClose(event, 'blur')
  },
})

/** The trigger's own handler, then Down or Up opens a closed menu. */
export const useMenuTriggerKeys: UseMenuTriggerKeys = ({ isOpen, onOpen, onKeyDown }) => ({
  onKeyDown: (event) => {
    onKeyDown?.(event)
    if (isOpen || !isMenuOpenKey(event.key)) return
    event.preventDefault()
    onOpen()
  },
})

/** A right click opens at the pointer; the context-menu key or Shift+F10 at the focused element's start corner. */
export const useContextPress: UseContextPress = ({ isEnabled, own, onPress }) => ({
  onContextMenu: (event: MouseEvent<HTMLElement>) => {
    ;(own as Own).onContextMenu?.(event as never)
    // Opened by the app, a right click is the app's: the browser's own menu is left alone.
    if (!isEnabled) return
    event.preventDefault()
    onPress({ top: event.clientY, left: event.clientX })
  },
  onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
    ;(own as Own).onKeyDown?.(event as never)
    if (!isEnabled || !isContextMenuKey(event)) return
    event.preventDefault()
    const { bottom, left } = (event.target as HTMLElement).getBoundingClientRect()
    onPress({ top: bottom, left })
  },
})

/** At the bottom start corner of the button pressed, as a context menu opens from the keyboard. */
export const pressPoint: PressPoint = (event) => tabMenuPoint(event.currentTarget)

/** Focuses the element, when there is one. */
export const focusNode: FocusNode = (node) => (node as HTMLElement | null)?.focus()

/** The element that has the focus. */
export const focusedNode: FocusedNode = () => document.activeElement

/**
 * The keys move the focus among the list's own rows (a submenu's rows are its own list's), after the
 * app's handler, which can keep a key from the list by preventing it; the list focuses its checked or
 * first row as it mounts, without scrolling the page.
 */
export const useMenuListKeys: UseMenuListKeys = ({ shouldWrap, shouldAutoFocus, onKeyDown }) => {
  const listRef = useRef<HTMLElement>(null)
  const [typeahead] = useState(() => createTypeahead())
  useEffect(() => {
    if (!shouldAutoFocus) return
    const list = listRef.current as HTMLElement
    // A menu open on mount (open by default, or from code) must not scroll the page to itself.
    ;(getMenuAutoFocusRow(list) ?? list).focus({ preventScroll: true })
  }, [shouldAutoFocus])
  return {
    ref: listRef,
    tabIndex: -1,
    onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
      const list = event.currentTarget
      // A key pressed in a nested submenu bubbles through here; that list handles its own.
      if ((event.target as HTMLElement).closest('[role="menu"]') !== list) return
      onKeyDown?.(event)
      if (event.defaultPrevented) return
      const { target, isHandled } = getMenuKeyTarget(
        event,
        getOwnRows(list),
        list.ownerDocument.activeElement,
        shouldWrap,
        typeahead
      )
      if (isHandled) event.preventDefault()
      target?.focus()
    },
  }
}

/**
 * A row takes the focus, which the pointer moves as it goes, so the row under the pointer and the row
 * the keys move are one; its submenu opens while it has the focus, the inward key, Enter or Space go
 * into it (its first row), the outward key or Escape come back to the row, and the focus leaving the
 * row and its submenu closes it. Enter and Space choose the row: the pressable's own keys. A `Select`'s
 * option leaves the focus on its field.
 */
export const useMenuRow: UseMenuRow = ({
  rowRef,
  isMenu,
  disabled,
  autoFocus,
  className,
  focusVisibleClassName,
  submenu,
}) => {
  const [isFocusVisible, setIsFocusVisible] = useState(false)
  // Set when a key goes in before the submenu is open: its first row is focused once it is.
  const isEntering = useRef(false)
  useEffect(() => {
    if (autoFocus) (rowRef.current as HTMLElement).focus()
  }, [autoFocus, rowRef])

  // Only ever called while the submenu is open, so its list is there.
  const focusFirstRow = () => {
    const list = document.getElementById(submenu.listId) as HTMLElement
    getNextRow(getOwnRows(list), null, 'first', false)?.focus()
  }
  useEffect(() => {
    if (!submenu.isOpen || !isEntering.current) return
    isEntering.current = false
    focusFirstRow()
  })

  return {
    className: joinMenuItemClassNames(className, isFocusVisible && focusVisibleClassName),
    rowProps: {
      tabIndex: -1,
      onMouseDown: (event: MouseEvent<HTMLElement>) => {
        if (!isMenu) event.preventDefault()
      },
      // A menu's row takes the focus under the pointer; an option leaves it on its field.
      onPointerMove: (event: MouseEvent<HTMLElement>) => {
        const target = event.currentTarget
        if (isMenu && !disabled && target.ownerDocument.activeElement !== target) target.focus()
      },
      onFocus: (event: FocusEvent<HTMLElement>) => {
        if (submenu.isEnabled) submenu.onOpen()
        if (focusVisibleClassName && isTooltipKeyboardFocus(event.currentTarget))
          setIsFocusVisible(true)
      },
      onBlur: () => setIsFocusVisible(false),
      onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
        const inward = menuInwardKey(isRtl(event.currentTarget))
        if (!submenu.isEnabled || ![inward, 'Enter', ' '].includes(event.key)) return
        event.preventDefault()
        event.stopPropagation()
        if (submenu.isOpen) {
          focusFirstRow()
          return
        }
        isEntering.current = true
        submenu.onOpen()
      },
    },
    entryProps: {
      onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
        const list = document.getElementById(submenu.listId)
        if ((event.target as HTMLElement).closest('[role="menu"]') !== list) return
        const outward = menuOutwardKey(isRtl(event.currentTarget))
        if (event.key !== outward && event.key !== 'Escape') return
        event.preventDefault()
        event.stopPropagation()
        // Focusing the row would reopen the submenu; closing it after keeps it closed.
        ;(rowRef.current as HTMLElement).focus()
        submenu.onClose()
      },
      onBlur: (event: FocusEvent<HTMLElement>) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) submenu.onClose()
      },
    },
  }
}
