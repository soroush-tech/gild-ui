'use client'

import {
  Children,
  cloneElement,
  useCallback,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
  type ReactElement,
  type SyntheticEvent,
} from 'react'
import type { PopoverPosition } from '@gild-ui/shared/props/Popover'
import {
  AnchorLayer,
  BaseView,
  useContextPress,
  focusedNode,
  focusNode,
  useMenuFocusLeave,
  useMenuSurfaceKeys,
} from '../../base'
import { MenuLayer } from '../../base/MenuLayer'
import { useTheme } from '../../engine/styleEngine'
import { useDefaultProps } from '../../hooks/useDefaultProps'
import { MenuItem } from '../../MenuItem/MenuItem'
import { mergeOverrides } from '../../style/overrides'
import { styled } from '../../style/styled'
import { useMenuPlacement } from '../hooks/useMenuPlacement'
import { MenuActivationContext } from '../MenuActivationContext'
import { MenuContext, type MenuContextValue } from '../MenuContext'
import { MenuItems } from '../MenuItems/MenuItems'
import type { MenuItemValue } from '../MenuListContext'
import { MenuListSlot } from '../MenuListSlot'
import { MenuPaper, MenuScroll } from '../MenuPaper'
import { contextMenuRootStyles } from './ContextMenu.styles'
import type { ContextMenuProps } from '../../../../react/src/Menu/ContextMenu/ContextMenu.types'
import type { MenuCloseReason } from '../../../../react/src/Menu/Menu/Menu.types'

// The menu surface, under a slot of its own: `theme.components.Menu.styleOverrides.paper` styles every
// menu's surface, `ContextMenu`'s this one's alone.
const ContextMenuPaper = styled(MenuPaper, {
  name: 'ContextMenu',
  slot: 'paper',
  label: 'ContextMenuPaper',
})() as unknown as typeof MenuPaper

// The list, under a slot of its own as the surface is: `theme.components.Menu.styleOverrides.list`
// styles every menu's lists, `ContextMenu`'s this one's alone.
const ContextMenuList = styled(MenuListSlot, {
  name: 'ContextMenu',
  slot: 'list',
  label: 'ContextMenuList',
})()

const ContextMenuRoot = styled(BaseView, { name: 'ContextMenu', label: 'ContextMenu' })(
  contextMenuRootStyles
) as unknown as ComponentType<Record<string, unknown>>

/**
 * A `MenuList` opened where it was asked for: on the web at the pointer by a right click over its
 * target, or at the focused element by the context-menu key or Shift+F10; on a phone where a long press
 * of its target was. It is placed and closes as `Menu` does, and gives the focus back to where it was.
 * The browser's own menu is held back only when this one opens. Its props are `@gild-ui/react`'s.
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
  // Only `data-*` and `aria-*` are left: they go to the `role="menu"` list, the element the user works,
  // while it is open. `style` and `className` stay on the root, the box around the target.
  ...attributes
}: Readonly<ContextMenuProps>) {
  // Resolution: explicit prop -> theme.components.ContextMenu.defaultProps -> literal fallback.
  const dp = useDefaultProps('ContextMenu')
  const marginThreshold = marginThresholdProp ?? dp.marginThreshold ?? 2
  const elevation = elevationProp ?? dp.elevation ?? 8
  const layer = layerProp ?? dp.layer ?? 'modal'
  const theme = useTheme()
  const [openPoint, setOpenPoint] = useState<PopoverPosition | null>(null)
  // Controlled, the app's `isOpen` and point say; on its own, the target's press did.
  const isControlled = isOpenProp !== undefined
  const point = isControlled ? (isOpenProp && anchorPosition) || null : openPoint
  const isOpen = point !== null
  // Where the focus was when the menu opened - it goes back there.
  const returnFocusRef = useRef<unknown>(null)
  // Set while a close gives the focus back: its leaving the box is that close, not a blur.
  const isReturningFocusRef = useRef(false)
  const generatedListId = useId()
  const listId = id ?? generatedListId

  const margin = Number.parseFloat(String(theme.space[marginThreshold]))
  const menuContext = useMemo<MenuContextValue>(
    () => ({ align: 'start', margin, elevation, layer, listProps: slotProps?.list }),
    [margin, elevation, layer, slotProps?.list]
  )
  const { placement, surfaceRef, surfaceProps, layerProps } = useMenuPlacement({
    isOpen,
    point,
    placement: 'below',
    align: 'start',
    margin,
  })

  // Opened by the app, the focus that was somewhere else goes back there as it does after a press of
  // the target: read before the list takes it.
  useLayoutEffect(() => {
    if (isControlled && isOpen) returnFocusRef.current = focusedNode()
  }, [isControlled, isOpen])

  const openAt = (at: PopoverPosition) => {
    returnFocusRef.current = focusedNode()
    setOpenPoint(at)
  }

  const close = useCallback(
    (event: SyntheticEvent, reason: MenuCloseReason) => {
      if (!isControlled) setOpenPoint(null)
      onClose?.(event, reason)
      if (reason === 'blur') return
      isReturningFocusRef.current = true
      focusNode(returnFocusRef.current)
      isReturningFocusRef.current = false
    },
    [isControlled, onClose]
  )

  const handleActivate = useCallback(
    (_value: MenuItemValue | undefined, event: SyntheticEvent) => close(event, 'select'),
    [close]
  )

  const focusLeave = useMenuFocusLeave(isOpen, close, isReturningFocusRef)
  const targetPress = useContextPress({
    isEnabled: !isControlled,
    own: (target?.props ?? {}) as Record<string, unknown>,
    onPress: openAt,
  })
  const surfaceKeys = useMenuSurfaceKeys({ onClose: close, onKeyDown })

  const hasRows = items ? items.length > 0 : Children.toArray(children).length > 0
  const rows = items ? <MenuItems items={items} /> : children

  return (
    <ContextMenuRoot {...mergeOverrides(slotProps?.root, { style, className })} {...focusLeave}>
      {target && cloneElement(target as ReactElement<Record<string, unknown>>, targetPress)}
      {isOpen && (
        <MenuLayer layer={layer} onClose={close}>
          <AnchorLayer {...layerProps}>
            <ContextMenuPaper
              {...slotProps?.paper}
              ref={surfaceRef}
              {...surfaceProps}
              elevation={elevation}
              layer={layer}
              margin={margin}
              borderRadius={borderRadiusProp ?? dp.borderRadius}
              placed={placement}
              {...surfaceKeys}
            >
              <MenuScroll>
                <MenuContext.Provider value={menuContext}>
                  <MenuActivationContext.Provider value={handleActivate}>
                    <ContextMenuList
                      {...slotProps?.list}
                      id={listId}
                      {...(ariaLabel ? { 'aria-label': ariaLabel } : {})}
                      {...attributes}
                      shouldAutoFocus
                      onSelect={onSelect}
                      color={colorProp ?? dp.color}
                      textColor={textColorProp ?? dp.textColor}
                      size={sizeProp ?? dp.size}
                      dense={denseProp ?? dp.dense}
                      width="100%"
                    >
                      {hasRows
                        ? rows
                        : emptyLabel != null && <MenuItem disabled>{emptyLabel}</MenuItem>}
                    </ContextMenuList>
                  </MenuActivationContext.Provider>
                </MenuContext.Provider>
              </MenuScroll>
            </ContextMenuPaper>
          </AnchorLayer>
        </MenuLayer>
      )}
    </ContextMenuRoot>
  )
}
