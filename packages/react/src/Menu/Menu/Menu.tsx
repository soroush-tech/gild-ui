'use client'

import {
  Children,
  cloneElement,
  useCallback,
  useId,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type ReactElement,
  type Ref,
  type SyntheticEvent,
} from 'react'
import { styled } from '@gild-ui/react-core/style/styled'
import { useDefaultProps } from '@gild-ui/react-core/theme/hooks/useDefaultProps'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import { MenuListSlot } from '../MenuListSlot'
import { mergeOverrides } from '@gild-ui/react-core/style/overrides'
import { getMenuStep, isMenuOpenKey } from '@gild-ui/shared/dom/menu'
import { menuRootStyles } from '@gild-ui/shared/styles/Menu'
import type { MenuCloseReason, MenuProps } from '@gild-ui/react-core/Menu/Menu/Menu.types'
import { MenuItem } from '#src/MenuItem'
import { MenuItems } from '../MenuItems'
import { MenuActivationContext } from '@gild-ui/react-core/Menu/MenuActivationContext'
import type { MenuItemValue } from '@gild-ui/react-core/Menu/MenuListContext'
import { useMenuPlacement } from '../hooks/useMenuPlacement'
import { MenuContext, type MenuContextValue } from '@gild-ui/react-core/Menu/MenuContext'
import { MenuPaper } from '../MenuPaper'
import { isRtl } from '#src/utils/isRtl'
import { assignRef } from '../utils/assignRef'
import { getElementRef } from '#src/utils/getElementRef'

export type {
  MenuAlign,
  MenuCloseReason,
  MenuProps,
  MenuStep,
} from '@gild-ui/react-core/Menu/Menu/Menu.types'

interface TriggerProps {
  id?: string
  ref?: Ref<HTMLElement>
  onClick?: (event: MouseEvent<HTMLElement>) => void
  onKeyDown?: (event: KeyboardEvent<HTMLElement>) => void
}

// Shrink-wraps the trigger, so its box is the trigger's - the list is placed against it.
const MenuRoot = styled('div', { name: 'Menu', label: 'Menu' })(menuRootStyles)

interface MenuTriggerProps {
  element: ReactElement<TriggerProps>
  id: string
  elementRef: (element: HTMLElement | null) => void
  isOpen: boolean
  listId: string
  onClick: (event: MouseEvent<HTMLElement>) => void
  onKeyDown: (event: KeyboardEvent<HTMLElement>) => void
}

/** The menu's trigger: the element given, as the button that opens the list. */
function MenuTrigger({
  element,
  id,
  elementRef,
  isOpen,
  listId,
  onClick,
  onKeyDown,
}: Readonly<MenuTriggerProps>) {
  return cloneElement(element, {
    id,
    ref: elementRef,
    'aria-haspopup': 'menu',
    'aria-expanded': isOpen,
    'aria-controls': isOpen ? listId : undefined,
    onClick,
    onKeyDown,
  } as TriggerProps)
}

/**
 * @description A trigger and the `MenuList` it opens. Not modal: no focus trap, no scroll
 * lock, nothing laid over the page, so the pointer passes over it freely. The list is
 * placed `position: fixed` in the window next to the trigger, so a panel's overflow
 * can't clip it, but stays inside the menu's own box in the DOM. Escape or a chosen row
 * closes it and returns focus to the trigger; focus leaving it closes it where it went.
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
  // Only `data-*` and `aria-*` are left: they go to the `role="menu"` list, the element the user
  // works, while it is open. `style` and `className` stay on the root, the box around the trigger.
  ...attributes
}: Readonly<MenuProps>) {
  // Resolution: explicit prop → theme.components.Menu.defaultProps → literal fallback.
  const dp = useDefaultProps('Menu')
  const align = alignProp ?? dp.align ?? 'start'
  const marginThreshold = marginThresholdProp ?? dp.marginThreshold ?? 2
  const elevation = elevationProp ?? dp.elevation ?? 8
  const layer = layerProp ?? dp.layer ?? 'modal'
  const borderRadius = borderRadiusProp ?? dp.borderRadius
  const color = colorProp ?? dp.color
  const textColor = textColorProp ?? dp.textColor
  const size = sizeProp ?? dp.size
  const dense = denseProp ?? dp.dense
  const theme = useTheme()
  const isControlled = isOpenProp !== undefined
  const [isOpenState, setIsOpenState] = useState(defaultOpen)
  const isOpen = isControlled ? isOpenProp : isOpenState
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLElement | null>(null)
  const surfaceRef = useRef<HTMLDivElement>(null)
  const generatedListId = useId()
  const listId = id ?? generatedListId
  const fallbackTriggerId = useId()
  const triggerId = trigger.props.id ?? fallbackTriggerId

  const margin = Number.parseFloat(String(theme.space[marginThreshold]))
  const menuContext = useMemo<MenuContextValue>(
    () => ({ align, margin, elevation, layer, listProps: slotProps?.list }),
    [align, margin, elevation, layer, slotProps?.list]
  )
  useMenuPlacement({
    isOpen,
    anchorRef: rootRef,
    surfaceRef,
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
      // Focus goes back to the trigger, unless it left the menu - then it stays where it went.
      if (reason !== 'blur') triggerRef.current?.focus()
    },
    [isControlled, onClose]
  )

  // The menu needs the trigger's element to hand focus back; the trigger's own ref still gets it.
  const triggerOwnRef = getElementRef<HTMLElement>(trigger)
  const setTriggerRef = useCallback(
    (element: HTMLElement | null) => {
      triggerRef.current = element
      assignRef(triggerOwnRef, element)
    },
    [triggerOwnRef]
  )

  const handleActivate = useCallback(
    (_value: MenuItemValue | undefined, event: SyntheticEvent) => close(event, 'select'),
    [close]
  )

  const handleTriggerClick = (event: MouseEvent<HTMLElement>) => {
    trigger.props.onClick?.(event)
    if (isOpen) close(event, 'triggerClick')
    else open()
  }

  const handleTriggerKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    trigger.props.onKeyDown?.(event)
    if (!isOpen && isMenuOpenKey(event.key)) {
      event.preventDefault()
      open()
    }
  }

  const handleSurfaceKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      close(event, 'escapeKey')
    } else if (onStep && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
      event.preventDefault()
      onStep(getMenuStep(event.key, isRtl(event.currentTarget)))
    }
    onKeyDown?.(event)
  }

  // Focus moving to anywhere outside the menu - a click elsewhere, Tab - closes it.
  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    const next = event.relatedTarget as Node | null
    if (isOpen && !event.currentTarget.contains(next)) close(event, 'blur')
  }

  const hasRows = items ? items.length > 0 : Children.toArray(children).length > 0
  const rows = items ? <MenuItems items={items} /> : children

  return (
    <MenuRoot
      ref={rootRef}
      {...mergeOverrides(slotProps?.root, { style, className })}
      onBlur={handleBlur}
    >
      <MenuTrigger
        element={trigger}
        id={triggerId}
        elementRef={setTriggerRef}
        isOpen={isOpen}
        listId={listId}
        onClick={handleTriggerClick}
        onKeyDown={handleTriggerKeyDown}
      />
      {isOpen && (
        <MenuPaper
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
              <MenuListSlot
                {...slotProps?.list}
                id={listId}
                {...(ariaLabel ? { 'aria-label': ariaLabel } : { 'aria-labelledby': triggerId })}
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
              </MenuListSlot>
            </MenuActivationContext.Provider>
          </MenuContext.Provider>
        </MenuPaper>
      )}
    </MenuRoot>
  )
}
