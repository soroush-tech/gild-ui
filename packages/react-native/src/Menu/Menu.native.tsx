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
import type { MenuCloseReason } from '@gild-ui/shared/props/Menu'
import type { MenuItemValue } from '@gild-ui/shared/props/MenuItem'
import { mergeOverrides } from '../platform/overrides'
import { styled } from '@gild-ui/react-core/style/styled'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import { useDefaultProps } from '@gild-ui/react-core/theme/hooks/useDefaultProps'
import { MenuActivationContext } from '@gild-ui/react-core/Menu/MenuActivationContext'
import { MenuContext, type MenuContextValue } from '@gild-ui/react-core/Menu/MenuContext'
import type { MenuProps } from '@gild-ui/react-core/Menu/Menu/Menu.types'
import { MenuItem } from '../MenuItem/MenuItem.native'
import { MenuItems } from './MenuItems.native'
import { MenuListSlot } from './MenuListSlot'
import { MenuSurface } from './MenuSurface.native'
import { useNativeMenuPlacement, type Measurable } from './placement'

// The phone's Menu, over the same props as the web's: a trigger, and the `MenuList` it opens under it,
// drawn into the app's `PortalHost` over the screens and placed by measuring the trigger in the window
// (`measureInWindow`) - flipped above it for want of room, kept the margin from the edges. A press of a
// row chooses it (`'select'`), a press of the trigger again closes it (`'triggerClick'`), and so does a
// press anywhere away from the list (`'blur'`). A phone has no keys: what Escape, the arrow keys and a
// menu bar do on the web (`onStep`, `onKeyDown`) is accepted and not used, and no focus is moved.

// Shrink-wraps the trigger: the list is placed against it.
const MenuRoot = styled('div', { name: 'Menu', label: 'Menu' })<{ collapsable?: boolean }>({
  alignSelf: 'flex-start' as const,
  flexDirection: 'row' as const,
})

type TriggerProps = { onClick?: (event: SyntheticEvent) => void }

/**
 * @description A trigger and the `MenuList` it opens, over the screens, placed under the trigger. A
 * press of a row, of the trigger or away from the list closes it.
 */
export function Menu({
  trigger,
  children,
  items,
  isOpen: isOpenProp,
  defaultOpen = false,
  onOpen,
  onClose,
  onSelect,
  align: alignProp,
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
  onStep: _onStep,
  onKeyDown: _onKeyDown,
  ...attributes
}: Readonly<MenuProps>) {
  const theme = useTheme()
  const dp = useDefaultProps('Menu')
  const align = alignProp ?? dp.align ?? 'start'
  const margin = Number.parseFloat(
    String(theme.space[marginThresholdProp ?? dp.marginThreshold ?? 2])
  )
  const elevation = elevationProp ?? dp.elevation ?? 8
  const layer = layerProp ?? dp.layer ?? 'modal'
  const [ownOpen, setOwnOpen] = useState(defaultOpen)
  const isControlled = isOpenProp !== undefined
  const isOpen = isOpenProp ?? ownOpen
  const anchor = useRef<Measurable | null>(null)
  const placement = useNativeMenuPlacement({ isOpen, anchor, align, margin })

  const menuContext = useMemo<MenuContextValue>(
    () => ({ align, margin, elevation, layer, listProps: slotProps?.list }),
    [align, margin, elevation, layer, slotProps?.list]
  )
  const close = useCallback(
    (event: SyntheticEvent | Event, reason: MenuCloseReason) => {
      if (!isControlled) setOwnOpen(false)
      onClose?.(event as SyntheticEvent, reason)
    },
    [isControlled, onClose]
  )
  const handleActivate = useCallback(
    (_value: MenuItemValue | undefined, event: SyntheticEvent) => close(event, 'select'),
    [close]
  )

  const own = trigger.props as TriggerProps
  const handleTriggerClick = (event: SyntheticEvent) => {
    own.onClick?.(event)
    if (isOpen) {
      close(event, 'triggerClick')
      return
    }
    if (!isControlled) setOwnOpen(true)
    onOpen?.()
  }

  const hasRows = items ? items.length > 0 : Children.toArray(children).length > 0
  const rows = items ? <MenuItems items={items} /> : children

  return (
    <MenuRoot
      {...mergeOverrides(slotProps?.root, { style, className })}
      ref={(node: unknown) => {
        anchor.current = node as Measurable | null
      }}
      collapsable={false}
    >
      {cloneElement(trigger as ReactElement<Record<string, unknown>>, {
        'aria-haspopup': 'menu',
        'aria-expanded': isOpen,
        onClick: handleTriggerClick,
      })}
      {isOpen && (
        <MenuSurface
          layer={layer}
          elevation={elevation}
          borderRadius={borderRadiusProp ?? dp.borderRadius}
          placement={placement.placed}
          paperProps={slotProps?.paper}
          layerRef={placement.layerRef}
          onLayerLayout={placement.onLayerLayout}
          onSurfaceLayout={placement.onSurfaceLayout}
          onDismiss={(event) => close(event, 'blur')}
        >
          <MenuContext.Provider value={menuContext}>
            <MenuActivationContext.Provider value={handleActivate}>
              <MenuListSlot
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
              </MenuListSlot>
            </MenuActivationContext.Provider>
          </MenuContext.Provider>
        </MenuSurface>
      )}
    </MenuRoot>
  )
}
