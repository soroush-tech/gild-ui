'use client'

import {
  Children,
  cloneElement,
  Fragment,
  isValidElement,
  useCallback,
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentType,
  type ReactElement,
  type ReactNode,
} from 'react'
import { splitAttributes } from '@gild-ui/shared/dom/splitAttributes'
import {
  fabMenuItemTimeout,
  fabMenuRootShouldForwardProp,
  fabMenuSystemProps,
} from '@gild-ui/shared/styles/FabMenu'
import { createShouldForwardProp } from '@gild-ui/shared/styles/shouldForwardProp'
import { BaseView, focusNode, useOutsidePress } from '../../base'
import { Fab } from '../../Fab'
import { useDefaultProps } from '../../hooks/useDefaultProps'
import { Icon } from '../../Icon'
import { mergeOverrides } from '../../style/overrides'
import { styled } from '../../style/styled'
import { systemParsers } from '../../style/systemProps'
import { Zoom } from '../../Zoom'
import { useFabMenuKeys } from '../fabMenuKeys'
import {
  FabMenuContext,
  FabMenuPlaceContext,
  type FabMenuCloseOptions,
  type FabMenuContextValue,
} from '../FabMenuContext'
import { fabMenuListStyles, fabMenuRootStyles, type FabMenuListStyleProps } from '../FabMenu.styles'
import { useFabMenuLayout } from '../hooks/useFabMenuLayout'
import type { FabMenuProps } from '../../../../react/src/FabMenu/FabMenu/FabMenu.types'

type Props = Record<string, unknown>

// The trigger's own box: the actions are placed against it, out of the flow.
const FabMenuRoot = styled(BaseView, {
  name: 'FabMenu',
  label: 'FabMenu',
  shouldForwardProp: fabMenuRootShouldForwardProp,
  systemProps: systemParsers(fabMenuSystemProps),
})(fabMenuRootStyles) as unknown as ComponentType<Props>

const FabMenuList = styled(BaseView, {
  name: 'FabMenu',
  slot: 'list',
  label: 'FabMenuList',
  shouldForwardProp: createShouldForwardProp(['layouts']),
})<FabMenuListStyleProps>(fabMenuListStyles) as unknown as ComponentType<Props>

// The actions, whatever groups them: a fragment's children are the menu's own.
const getItems = (children: ReactNode): ReactElement[] =>
  Children.toArray(children).flatMap((child) => {
    if (!isValidElement<{ children?: ReactNode }>(child)) return []
    if (child.type !== Fragment) return [child]
    // Keyed under the fragment's, so two fragments' first actions are not the same key.
    return getItems(child.props.children).map((inner) =>
      cloneElement(inner, { key: `${child.key}/${inner.key}` })
    )
  })

/**
 * A `Fab` that opens a stack of actions - extended pills, each a `FabMenuItem` - from one corner of a
 * page or a screen. The trigger is a disclosure button (`aria-expanded`, and `aria-controls` on the web),
 * its icon turning to a close one while open; the actions zoom in over `theme.transitions`. Choosing an
 * action closes it and, on the web, so do Escape and a press away; Escape and an action give the focus
 * back to the trigger, and the arrow keys, Home and End walk the actions and the trigger in the order
 * they are drawn. Where it floats is the page's. Its props are `@gild-ui/react`'s.
 */
export function FabMenu({
  children,
  icon,
  closeIcon,
  label,
  'aria-label': ariaLabel,
  isOpen: isOpenProp,
  defaultOpen = false,
  onOpen,
  onClose,
  direction: directionProp,
  align: alignProp,
  color,
  size: sizeProp,
  className,
  style,
  slotProps,
  ...rest
}: Readonly<FabMenuProps>) {
  // `data-*` and `aria-*` go to the trigger, the button the user works; the space props, `style`
  // and `className` to the root, the box around it and its actions.
  const [attributes, spaceProps] = splitAttributes(rest)
  const dp = useDefaultProps('FabMenu')
  const asked = directionProp ?? dp.direction ?? 'up'
  const align = alignProp ?? dp.align
  const size = sizeProp ?? dp.size ?? 'md'
  const [ownOpen, setOwnOpen] = useState(defaultOpen)
  const isOpen = isOpenProp ?? ownOpen
  const listId = useId()
  const rootRef = useRef<unknown>(null)
  const listRef = useRef<unknown>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  // The actions' elements by their place, for the keys to walk.
  const itemsRef = useRef<unknown[]>([])

  // Both are asked only from what is shown for it: a closed trigger opens, an open menu closes.
  const open = (event: unknown) => {
    setOwnOpen(true)
    onOpen?.(event as Event)
  }
  const close = useCallback(
    (event: unknown, { returnFocus = false }: FabMenuCloseOptions = {}) => {
      setOwnOpen(false)
      onClose?.(event as Event)
      // Chosen, or closed with Escape, the focus was on what is gone: it goes back to the trigger.
      if (returnFocus) focusNode(triggerRef.current)
    },
    [onClose]
  )
  const register = useCallback((place: number, node: unknown) => {
    itemsRef.current[place] = node
  }, [])
  // A press anywhere but in the menu closes it, on the web: the focus is where the press put it.
  useOutsidePress({ isEnabled: isOpen, insideRef: rootRef, onPress: close })

  const items = getItems(children)
  // Where they go once measured: a row that is wider than the room beside the trigger is a column.
  const { layouts, isRtl } = useFabMenuLayout({
    isOpen,
    direction: asked,
    align,
    listRef,
    triggerRef,
    itemCount: items.length,
  })
  const direction = layouts[isRtl ? 'rtl' : 'ltr'].direction
  const keys = useFabMenuKeys({
    isOpen,
    direction,
    isRtl,
    items: itemsRef,
    trigger: triggerRef,
    open,
    close,
  })

  // The trigger's icon turns to a close one while the menu is open.
  const triggerIcon = isOpen
    ? (closeIcon ?? <Icon name="close" color="inherit" />)
    : (icon ?? <Icon name="add" color="inherit" />)
  const isExtended = label !== undefined

  const context = useMemo<FabMenuContextValue>(
    () => ({ close, size, register }),
    [close, size, register]
  )

  return (
    <FabMenuContext.Provider value={context}>
      <FabMenuRoot
        ref={rootRef}
        {...mergeOverrides(slotProps?.root, { style, className })}
        {...keys}
        {...spaceProps}
      >
        <FabMenuList
          ref={listRef}
          id={listId}
          layouts={layouts}
          {...mergeOverrides(slotProps?.list)}
        >
          {items.map((item, index) => (
            <FabMenuPlaceContext.Provider key={item.key} value={index}>
              <Zoom
                isShown={isOpen}
                shouldAppear={false}
                // The action next to the trigger comes quickest, the farthest last: a stack that unfolds.
                timeout={fabMenuItemTimeout(index, items.length, direction)}
              >
                {item}
              </Zoom>
            </FabMenuPlaceContext.Provider>
          ))}
        </FabMenuList>
        <Fab
          ref={triggerRef}
          variant={isExtended ? 'extended' : 'circular'}
          color={color ?? dp.color ?? 'primary'}
          size={size}
          startIcon={isExtended ? triggerIcon : undefined}
          {...attributes}
          aria-label={isExtended ? undefined : ariaLabel}
          aria-expanded={isOpen}
          aria-controls={isOpen ? listId : undefined}
          onClick={(event) => (isOpen ? close(event) : open(event))}
        >
          {isExtended ? label : triggerIcon}
        </Fab>
      </FabMenuRoot>
    </FabMenuContext.Provider>
  )
}
