'use client'

import {
  Children,
  cloneElement,
  useCallback,
  useLayoutEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type ReactElement,
  type SyntheticEvent,
} from 'react'
import { styled } from '@gild-ui/react-core/style/styled'
import { useDefaultProps } from '@gild-ui/react-core/theme/hooks/useDefaultProps'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import type { PopoverPosition } from '@gild-ui/shared/props/Popover'
import { isContextMenuKey } from '@gild-ui/shared/dom/menu'
import { contextMenuRootStyles } from '@gild-ui/shared/styles/Menu'
import { MenuListSlot } from '../MenuListSlot'
import { mergeOverrides } from '@gild-ui/react-core/style/overrides'
import type { ContextMenuProps } from '@gild-ui/react-core/Menu/ContextMenu/ContextMenu.types'
import { MenuItem } from '#src/MenuItem'
import { MenuItems } from '../MenuItems'
import { MenuActivationContext } from '@gild-ui/react-core/Menu/MenuActivationContext'
import type { MenuItemValue } from '@gild-ui/react-core/Menu/MenuListContext'
import { MenuContext, type MenuContextValue } from '@gild-ui/react-core/Menu/MenuContext'
import { MenuPaper, type MenuPaperProps } from '../MenuPaper'
import { useMenuPlacement } from '../hooks/useMenuPlacement'
import type { MenuCloseReason } from '../Menu'

export type { ContextMenuProps } from '@gild-ui/react-core/Menu/ContextMenu/ContextMenu.types'

interface TargetProps {
  onContextMenu?: (event: MouseEvent<HTMLElement>) => void
  onKeyDown?: (event: KeyboardEvent<HTMLElement>) => void
}

// Lays nothing out of its own: the target keeps its place, and the list is fixed in the window.
// The menu surface, under a slot of its own: `theme.components.Menu.styleOverrides.paper`
// styles every menu's surface, `ContextMenu`'s this one's alone.
const ContextMenuPaper = styled(MenuPaper, {
  name: 'ContextMenu',
  slot: 'paper',
  label: 'ContextMenuPaper',
})<MenuPaperProps>()

// The list, under a slot of its own as the surface is: `theme.components.Menu.styleOverrides.list`
// styles every menu's lists, `ContextMenu`'s this one's alone.
const ContextMenuList = styled(MenuListSlot, {
  name: 'ContextMenu',
  slot: 'list',
  label: 'ContextMenuList',
})()

const ContextMenuRoot = styled('div', { name: 'ContextMenu', label: 'ContextMenu' })(
  contextMenuRootStyles
)

interface ContextMenuTargetProps {
  element: ReactElement<TargetProps>
  onContextMenu: (event: MouseEvent<HTMLElement>) => void
  onKeyDown: (event: KeyboardEvent<HTMLElement>) => void
}

/** The element given, listening for a right-click and the context-menu keys. */
function ContextMenuTarget({ element, onContextMenu, onKeyDown }: ContextMenuTargetProps) {
  return cloneElement(element, { onContextMenu, onKeyDown })
}

/**
 * @description A `MenuList` opened at the pointer by a right-click over its target, or at
 * the focused element by the context-menu key or Shift+F10. It is placed and closes as
 * `Menu` does - Escape, a chosen row or focus leaving - and gives focus back to where it
 * was. The browser's own menu is held back only when this one opens.
 */
export function ContextMenu({
  target,
  isOpen: isOpenProp,
  anchorPosition,
  children,
  items,
  onClose,
  onSelect,
  onKeyDown,
  marginThreshold: marginThresholdProp,
  elevation: elevationProp,
  layer: layerProp,
  borderRadius: borderRadiusProp,
  emptyLabel,
  color: colorProp,
  textColor: textColorProp,
  size: sizeProp,
  dense: denseProp,
  'aria-label': ariaLabel,
  id,
  className,
  style,
  slotProps,
  // Only `data-*` and `aria-*` are left: they go to the `role="menu"` list, the element the user
  // works, while it is open. `style` and `className` stay on the root, the box around the target.
  ...attributes
}: Readonly<ContextMenuProps>) {
  // Resolution: explicit prop → theme.components.ContextMenu.defaultProps → literal fallback.
  const dp = useDefaultProps('ContextMenu')
  const marginThreshold = marginThresholdProp ?? dp.marginThreshold ?? 2
  const elevation = elevationProp ?? dp.elevation ?? 8
  const layer = layerProp ?? dp.layer ?? 'modal'
  const borderRadius = borderRadiusProp ?? dp.borderRadius
  const color = colorProp ?? dp.color
  const textColor = textColorProp ?? dp.textColor
  const size = sizeProp ?? dp.size
  const dense = denseProp ?? dp.dense
  const theme = useTheme()
  const [openPoint, setOpenPoint] = useState<PopoverPosition | null>(null)
  // Controlled, the app's `isOpen` and point say; on its own, the target's right-click did.
  const isControlled = isOpenProp !== undefined
  const point = isControlled ? (isOpenProp && anchorPosition) || null : openPoint
  const isOpen = point !== null
  const rootRef = useRef<HTMLDivElement>(null)
  const surfaceRef = useRef<HTMLDivElement>(null)
  // Where focus was when the menu opened - it goes back there.
  const returnFocusRef = useRef<HTMLElement | null>(null)
  // Set while a close gives the focus back: its leaving the box is that close, not a blur.
  const isReturningFocusRef = useRef(false)
  const generatedListId = useId()
  const listId = id ?? generatedListId

  const margin = Number.parseFloat(String(theme.space[marginThreshold]))
  const menuContext = useMemo<MenuContextValue>(
    () => ({ align: 'start', margin, elevation, layer, listProps: slotProps?.list }),
    [margin, elevation, layer, slotProps?.list]
  )
  useMenuPlacement({
    isOpen,
    anchorRef: rootRef,
    anchorPosition: point,
    surfaceRef,
    placement: 'below',
    align: 'start',
    margin,
  })

  // Opened by the app, the focus that was somewhere else goes back there as it does after a
  // right-click: read before the list takes it.
  useLayoutEffect(() => {
    if (isControlled && isOpen) returnFocusRef.current = document.activeElement as HTMLElement
  }, [isControlled, isOpen])

  const openAt = (top: number, left: number) => {
    returnFocusRef.current = document.activeElement as HTMLElement
    setOpenPoint({ top, left })
  }

  const close = useCallback(
    (event: SyntheticEvent, reason: MenuCloseReason) => {
      if (!isControlled) setOpenPoint(null)
      onClose?.(event, reason)
      if (reason === 'blur') return
      isReturningFocusRef.current = true
      returnFocusRef.current?.focus()
      isReturningFocusRef.current = false
    },
    [isControlled, onClose]
  )

  const handleActivate = useCallback(
    (_value: MenuItemValue | undefined, event: SyntheticEvent) => close(event, 'select'),
    [close]
  )

  const handleContextMenu = (event: MouseEvent<HTMLElement>) => {
    target?.props.onContextMenu?.(event)
    // Opened by the app, a right-click is the app's: the browser's own menu is left alone.
    if (isControlled) return
    event.preventDefault()
    openAt(event.clientY, event.clientX)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    target?.props.onKeyDown?.(event)
    if (isControlled || !isContextMenuKey(event)) return
    event.preventDefault()
    // From the keyboard it opens at the focused element's start corner.
    const { bottom, left } = (event.target as HTMLElement).getBoundingClientRect()
    openAt(bottom, left)
  }

  const handleSurfaceKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      close(event, 'escapeKey')
    }
    onKeyDown?.(event)
  }

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    const next = event.relatedTarget as Node | null
    if (isOpen && !isReturningFocusRef.current && !event.currentTarget.contains(next))
      close(event, 'blur')
  }

  const hasRows = items ? items.length > 0 : Children.toArray(children).length > 0
  const rows = items ? <MenuItems items={items} /> : children

  return (
    <ContextMenuRoot
      ref={rootRef}
      {...mergeOverrides(slotProps?.root, { style, className })}
      onBlur={handleBlur}
    >
      {target && (
        <ContextMenuTarget
          element={target}
          onContextMenu={handleContextMenu}
          onKeyDown={handleKeyDown}
        />
      )}
      {isOpen && (
        <ContextMenuPaper
          {...slotProps?.paper}
          ref={surfaceRef}
          elevation={elevation}
          layer={layer}
          margin={margin}
          borderRadius={borderRadius}
          onKeyDown={handleSurfaceKeyDown}
        >
          <MenuContext.Provider value={menuContext}>
            <MenuActivationContext.Provider value={handleActivate}>
              <ContextMenuList
                {...slotProps?.list}
                id={listId}
                {...(ariaLabel ? { 'aria-label': ariaLabel } : {})}
                {...attributes}
                shouldAutoFocus
                onSelect={onSelect}
                color={color}
                textColor={textColor}
                size={size}
                dense={dense}
                width="100%"
              >
                {hasRows ? rows : emptyLabel != null && <MenuItem disabled>{emptyLabel}</MenuItem>}
              </ContextMenuList>
            </MenuActivationContext.Provider>
          </MenuContext.Provider>
        </ContextMenuPaper>
      )}
    </ContextMenuRoot>
  )
}
