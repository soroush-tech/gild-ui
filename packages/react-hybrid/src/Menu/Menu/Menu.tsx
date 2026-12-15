'use client'

import {
  Children,
  cloneElement,
  useCallback,
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentType,
  type KeyboardEvent,
  type ReactElement,
  type SyntheticEvent,
} from 'react'
import {
  AnchorLayer,
  BaseView,
  focusNode,
  useMenuFocusLeave,
  useMenuSurfaceKeys,
  useMenuTriggerKeys,
  select,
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
import { assignRef, elementRef } from '../utils/assignRef'
import { menuRootStyles } from './Menu.styles'
import type { MenuCloseReason, MenuProps } from '../../../../react/src/Menu/Menu/Menu.types'

const MenuRoot = styled(BaseView, { name: 'Menu', label: 'Menu' })(
  menuRootStyles
) as unknown as ComponentType<Record<string, unknown>>

// A phone measures the box in the window: it must not be left out of the platform's views.
const measured = select<Record<string, unknown>>({ web: {}, native: { collapsable: false } })

/** What a trigger is given: an id, a ref, and the handlers that open the menu. */
type TriggerProps = Record<string, unknown> & {
  onClick?: (event: SyntheticEvent) => void
  onKeyDown?: (event: KeyboardEvent<HTMLElement>) => void
}

interface MenuTriggerProps {
  element: ReactElement<TriggerProps>
  id: string
  elementRef: (element: unknown) => void
  isOpen: boolean
  listId: string
  onClick: (event: SyntheticEvent) => void
  onOpen: () => void
}

/** The menu's trigger: the element given, as the button that opens the list. */
function MenuTrigger({
  element,
  id,
  elementRef,
  isOpen,
  listId,
  onClick,
  onOpen,
}: Readonly<MenuTriggerProps>) {
  const keys = useMenuTriggerKeys({ isOpen, onOpen, onKeyDown: element.props.onKeyDown })
  return cloneElement(element, {
    id,
    ref: elementRef,
    'aria-haspopup': 'menu',
    'aria-expanded': isOpen,
    'aria-controls': isOpen ? listId : undefined,
    onClick,
    ...keys,
  })
}

/**
 * A trigger and the `MenuList` it opens. Not modal: no focus trap and no scroll lock. On the web the
 * list is placed `position: fixed` in the window next to the trigger, so a panel's overflow can't clip
 * it, but stays inside the menu's own box in the page; Escape or a chosen row closes it and gives the
 * focus back to the trigger, and the focus leaving it closes it where it went. On a phone the list is
 * drawn over the screens, placed against the trigger; a press beside it or the back button closes it.
 * Its props are `@gild-ui/react`'s.
 */
export function Menu({
  trigger,
  children,
  items,
  isOpen: isOpenProp,
  defaultOpen = false,
  onOpen,
  onClose,
  onStep,
  onSelect,
  onKeyDown,
  align: alignProp,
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
  // while it is open. `style` and `className` stay on the root, the box around the trigger.
  ...attributes
}: Readonly<MenuProps>) {
  // Resolution: explicit prop -> theme.components.Menu.defaultProps -> literal fallback.
  const dp = useDefaultProps('Menu')
  const align = alignProp ?? dp.align ?? 'start'
  const marginThreshold = marginThresholdProp ?? dp.marginThreshold ?? 2
  const elevation = elevationProp ?? dp.elevation ?? 8
  const layer = layerProp ?? dp.layer ?? 'modal'
  const theme = useTheme()
  const isControlled = isOpenProp !== undefined
  const [isOpenState, setIsOpenState] = useState(defaultOpen)
  const isOpen = isControlled ? isOpenProp : isOpenState
  const rootRef = useRef<unknown>(null)
  const triggerRef = useRef<unknown>(null)
  const generatedListId = useId()
  const listId = id ?? generatedListId
  const fallbackTriggerId = useId()
  const own = trigger.props as TriggerProps
  const triggerId = (own.id as string | undefined) ?? fallbackTriggerId

  // The spacing token in pixels (points on a phone), for the arithmetic of the placement.
  const margin = Number.parseFloat(String(theme.space[marginThreshold]))
  const menuContext = useMemo<MenuContextValue>(
    () => ({ align, margin, elevation, layer, listProps: slotProps?.list }),
    [align, margin, elevation, layer, slotProps?.list]
  )
  const { placement, surfaceRef, surfaceProps, layerProps } = useMenuPlacement({
    isOpen,
    anchor: () => rootRef.current,
    placement: 'below',
    align,
    margin,
  })

  const open = () => {
    if (!isControlled) setIsOpenState(true)
    onOpen?.()
  }

  const close = useCallback(
    (event: SyntheticEvent, reason: MenuCloseReason) => {
      if (!isControlled) setIsOpenState(false)
      onClose?.(event, reason)
      // The focus goes back to the trigger, unless it left the menu - then it stays where it went.
      if (reason !== 'blur') focusNode(triggerRef.current)
    },
    [isControlled, onClose]
  )

  // The menu needs the trigger's element to hand the focus back; the trigger's own ref still gets it.
  const triggerOwnRef = elementRef<unknown>(trigger)
  const setTriggerRef = useCallback(
    (element: unknown) => {
      triggerRef.current = element
      assignRef(triggerOwnRef, element)
    },
    [triggerOwnRef]
  )

  const handleActivate = useCallback(
    (_value: MenuItemValue | undefined, event: SyntheticEvent) => close(event, 'select'),
    [close]
  )

  const handleTriggerClick = (event: SyntheticEvent) => {
    own.onClick?.(event)
    if (isOpen) close(event, 'triggerClick')
    else open()
  }

  const focusLeave = useMenuFocusLeave(isOpen, close)
  const surfaceKeys = useMenuSurfaceKeys({ onClose: close, onStep, onKeyDown })

  const hasRows = items ? items.length > 0 : Children.toArray(children).length > 0
  const rows = items ? <MenuItems items={items} /> : children

  return (
    <MenuRoot
      ref={rootRef}
      {...mergeOverrides(slotProps?.root, { style, className })}
      {...measured}
      {...focusLeave}
    >
      <MenuTrigger
        element={trigger as ReactElement<TriggerProps>}
        id={triggerId}
        elementRef={setTriggerRef}
        isOpen={isOpen}
        listId={listId}
        onClick={handleTriggerClick}
        onOpen={open}
      />
      {isOpen && (
        <MenuLayer layer={layer} onClose={close}>
          <AnchorLayer {...layerProps}>
            <MenuPaper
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
                    <MenuListSlot
                      {...slotProps?.list}
                      id={listId}
                      {...(ariaLabel
                        ? { 'aria-label': ariaLabel }
                        : { 'aria-labelledby': triggerId })}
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
                    </MenuListSlot>
                  </MenuActivationContext.Provider>
                </MenuContext.Provider>
              </MenuScroll>
            </MenuPaper>
          </AnchorLayer>
        </MenuLayer>
      )}
    </MenuRoot>
  )
}
