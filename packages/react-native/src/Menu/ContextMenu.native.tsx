import {
  Children,
  cloneElement,
  useCallback,
  useMemo,
  useRef,
  useState,
  type ReactElement,
  type SyntheticEvent,
} from 'react'
import type { GestureResponderEvent } from 'react-native'
import type { MenuCloseReason } from '@gild-ui/shared/props/Menu'
import type { MenuItemValue } from '@gild-ui/shared/props/MenuItem'
import type { PopoverPosition } from '@gild-ui/shared/props/Popover'
import { mergeOverrides } from '../platform/overrides'
import { styled } from '@gild-ui/react-core/style/styled'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import { useDefaultProps } from '@gild-ui/react-core/theme/hooks/useDefaultProps'
import { MenuActivationContext } from '@gild-ui/react-core/Menu/MenuActivationContext'
import { MenuContext, type MenuContextValue } from '@gild-ui/react-core/Menu/MenuContext'
import type { ContextMenuProps } from '@gild-ui/react-core/Menu/ContextMenu/ContextMenu.types'
import { MenuItem } from '../MenuItem/MenuItem.native'
import { MenuItems } from './MenuItems.native'
import { MenuListSlot } from './MenuListSlot'
import { MenuPaper } from './MenuPaper'
import { MenuSurface } from './MenuSurface.native'
import { useNativeMenuPlacement, type Measurable } from './placement'

// The phone's ContextMenu, over the same props as the web's. A phone has no right-click and no
// context-menu key: a long press of the target opens the menu where the finger is (the press's
// `pageX` and `pageY`, a point of the window). It is drawn and placed as `Menu` is, and a press of a
// row or away from the list closes it.

// The menu surface, under a slot of its own: `theme.components.Menu.styleOverrides.paper` styles every
// menu's surface, `ContextMenu`'s this one's alone.
const ContextMenuPaper = styled(MenuPaper, {
  name: 'ContextMenu',
  slot: 'paper',
  label: 'ContextMenuPaper',
})()

// The list, under a slot of its own as the surface is.
const ContextMenuList = styled(MenuListSlot, {
  name: 'ContextMenu',
  slot: 'list',
  label: 'ContextMenuList',
})()

// Lays nothing out of its own: the target keeps its place.
const ContextMenuRoot = styled('div', { name: 'ContextMenu', label: 'ContextMenu' })({})

type TargetProps = { onLongPress?: (event: GestureResponderEvent) => void }

/**
 * @description A `MenuList` opened where a long press of its target was, over the screens. A press
 * of a row or away from the list closes it.
 */
export function ContextMenu({
  target,
  isOpen: isOpenProp,
  anchorPosition,
  children,
  items,
  onClose,
  onSelect,
  marginThreshold: marginThresholdProp,
  elevation: elevationProp,
  layer: layerProp,
  borderRadius: borderRadiusProp,
  emptyLabel,
  color,
  textColor,
  size,
  dense,
  'aria-label': ariaLabel,
  id,
  className,
  style,
  slotProps,
  // What keys do: accepted and not used on a phone.
  onKeyDown: _onKeyDown,
  ...attributes
}: Readonly<ContextMenuProps>) {
  const theme = useTheme()
  const dp = useDefaultProps('ContextMenu')
  const margin = Number.parseFloat(
    String(theme.space[marginThresholdProp ?? dp.marginThreshold ?? 2])
  )
  const elevation = elevationProp ?? dp.elevation ?? 8
  const layer = layerProp ?? dp.layer ?? 'modal'
  const [openPoint, setOpenPoint] = useState<PopoverPosition | null>(null)
  // Controlled, the app's `isOpen` and point say; on its own, the target's long press did.
  const isControlled = isOpenProp !== undefined
  const point = isControlled ? (isOpenProp && anchorPosition) || null : openPoint
  const isOpen = point !== null
  const anchor = useRef<Measurable | null>(null)
  const placement = useNativeMenuPlacement({ isOpen, anchor, point, align: 'start', margin })

  const menuContext = useMemo<MenuContextValue>(
    () => ({ align: 'start', margin, elevation, layer, listProps: slotProps?.list }),
    [margin, elevation, layer, slotProps?.list]
  )
  const close = useCallback(
    (event: SyntheticEvent | Event, reason: MenuCloseReason) => {
      if (!isControlled) setOpenPoint(null)
      onClose?.(event as SyntheticEvent, reason)
    },
    [isControlled, onClose]
  )
  const handleActivate = useCallback(
    (_value: MenuItemValue | undefined, event: SyntheticEvent) => close(event, 'select'),
    [close]
  )

  const handleLongPress = (event: GestureResponderEvent) => {
    ;(target?.props as TargetProps | undefined)?.onLongPress?.(event)
    // Opened by the app, a long press is the app's.
    if (isControlled) return
    setOpenPoint({ top: event.nativeEvent.pageY, left: event.nativeEvent.pageX })
  }

  const hasRows = items ? items.length > 0 : Children.toArray(children).length > 0
  const rows = items ? <MenuItems items={items} /> : children

  return (
    <ContextMenuRoot {...mergeOverrides(slotProps?.root, { style, className })}>
      {target &&
        cloneElement(target as ReactElement<Record<string, unknown>>, {
          onLongPress: handleLongPress,
        })}
      {isOpen && (
        <MenuSurface
          layer={layer}
          elevation={elevation}
          borderRadius={borderRadiusProp ?? dp.borderRadius}
          placement={placement.placed}
          paperProps={slotProps?.paper}
          Paper={ContextMenuPaper}
          layerRef={placement.layerRef}
          onLayerLayout={placement.onLayerLayout}
          onSurfaceLayout={placement.onSurfaceLayout}
          onDismiss={(event) => close(event, 'blur')}
        >
          <MenuContext.Provider value={menuContext}>
            <MenuActivationContext.Provider value={handleActivate}>
              <ContextMenuList
                {...mergeOverrides(slotProps?.list)}
                id={id}
                aria-label={ariaLabel}
                {...attributes}
                onSelect={onSelect}
                color={color ?? dp.color}
                textColor={textColor ?? dp.textColor}
                size={size ?? dp.size}
                dense={dense ?? dp.dense}
              >
                {hasRows ? rows : emptyLabel != null && <MenuItem disabled>{emptyLabel}</MenuItem>}
              </ContextMenuList>
            </MenuActivationContext.Provider>
          </MenuContext.Provider>
        </MenuSurface>
      )}
    </ContextMenuRoot>
  )
}
