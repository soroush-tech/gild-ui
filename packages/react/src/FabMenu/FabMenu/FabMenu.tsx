'use client'

import {
  Children,
  cloneElement,
  Fragment,
  isValidElement,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  type KeyboardEvent,
  type ReactNode,
  type ReactElement,
  type SyntheticEvent,
} from 'react'
import { styled, type LiveValue } from '@gild-ui/react-core/style/styled'
import { useLiveValue } from '#src/style/hooks/useLiveValue'
import { useDefaultProps } from '@gild-ui/react-core/theme/hooks/useDefaultProps'
import { Fab } from '#src/Fab'
import { Icon } from '#src/Icon'
import { Zoom } from '#src/Zoom'
import { isRtl } from '#src/utils/isRtl'
import { useControlled } from '@gild-ui/hooks/useControlled'
import { FabMenuContext } from '@gild-ui/react-core/FabMenu/FabMenuContext'
import { useFabMenuLayout } from '../hooks/useFabMenuLayout'
import { mergeOverrides } from '@gild-ui/react-core/style/overrides'
import type {
  FabMenuAlign,
  FabMenuDirection,
  FabMenuProps,
} from '@gild-ui/react-core/FabMenu/FabMenu/FabMenu.types'
import { splitAttributes } from '@gild-ui/shared/dom/splitAttributes'
import {
  fabMenuDrawn,
  fabMenuFocusTarget,
  fabMenuItemSelector,
  fabMenuItemTimeout,
  fabMenuKeyAction,
  fabMenuListShouldForwardProp,
  fabMenuListStyles,
  fabMenuRootShouldForwardProp,
  fabMenuRootStyles,
  fabMenuSystemProps,
} from '@gild-ui/shared/styles/FabMenu'

export type { FabMenuProps } from '@gild-ui/react-core/FabMenu/FabMenu/FabMenu.types'

interface ListStyle {
  direction: FabMenuDirection
  align: FabMenuAlign
  maxWidth?: LiveValue
  maxHeight?: LiveValue
}

// The trigger's own box: the actions are placed against it, out of the flow, so the page holds
// only the trigger.
const FabMenuRoot = styled('div', {
  name: 'FabMenu',
  label: 'FabMenu',
  shouldForwardProp: fabMenuRootShouldForwardProp,
  systemProps: fabMenuSystemProps,
})(fabMenuRootStyles)

const FabMenuList = styled('div', {
  name: 'FabMenu',
  slot: 'list',
  label: 'FabMenuList',
  shouldForwardProp: fabMenuListShouldForwardProp,
})<ListStyle>(fabMenuListStyles)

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
 * @description A `Fab` that opens a stack of actions - extended pills, each a `FabMenuItem` - from
 * one corner of a page. The trigger is a disclosure button: `aria-expanded` and `aria-controls`,
 * its icon turning to a close one while open. The actions zoom in over `theme.transitions` and are
 * out of the tree while closed. Escape, a press away, or choosing an action closes it and, for
 * Escape and an action, returns the focus to the trigger; the arrow keys, Home and End walk the
 * actions and the trigger in the order they are drawn. Where it floats is the page's.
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
  const [isOpen, setIsOpen] = useControlled({ controlled: isOpenProp, default: defaultOpen })
  const listId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  // Both are asked only from what is shown for it: a closed trigger opens, an open menu closes.
  const open = (event: SyntheticEvent | Event) => {
    setIsOpen(true)
    onOpen?.(event)
  }
  const close = useCallback(
    (event: SyntheticEvent | Event) => {
      setIsOpen(false)
      onClose?.(event)
      // Chosen with a pointer or a key, the focus was on an action that is gone: it goes back.
      if (event.type === 'click' || event.type === 'keydown') triggerRef.current!.focus()
    },
    [setIsOpen, onClose]
  )

  // A press anywhere but in the menu closes it - the focus is where the press put it.
  useEffect(() => {
    if (!isOpen) return undefined
    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) close(event)
    }
    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [isOpen, close])

  const items = getItems(children)
  // Where they go once measured: a row that is wider than the room beside the trigger is a column.
  const layout = useFabMenuLayout({
    isOpen,
    direction: asked,
    align,
    listRef,
    triggerRef,
    itemCount: items.length,
  })
  const direction = layout.direction
  // The room a column has is measured again on every scroll and resize while open: each length is
  // one CSS variable, so the list's class stays the same as it changes.
  const maxWidth = useLiveValue(layout.maxWidth ?? 0, 'px')
  const maxHeight = useLiveValue(layout.maxHeight ?? 0, 'px')

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const action = fabMenuKeyAction(event.key, { isOpen, direction })
    if (action === undefined) return
    if (action !== 'walk') {
      event.preventDefault()
      if (action === 'close') close(event)
      else open(event)
      return
    }
    // As drawn, along the axis: the actions before the trigger - above it, or at its start - or after.
    const found = [...rootRef.current!.querySelectorAll<HTMLElement>(fabMenuItemSelector)]
    const drawn = fabMenuDrawn(found, triggerRef.current!, direction)
    const at = drawn.indexOf(document.activeElement as HTMLElement)
    if (at === -1) return
    event.preventDefault()
    const rtl = isRtl(rootRef.current!)
    drawn[
      fabMenuFocusTarget(event.key, { direction, isRtl: rtl, at, last: drawn.length - 1 })
    ].focus()
  }

  // The trigger's icon turns to a close one while the menu is open.
  const triggerIcon = isOpen
    ? (closeIcon ?? <Icon name="close" color="inherit" />)
    : (icon ?? <Icon name="add" color="inherit" />)
  const isExtended = label !== undefined

  const context = useMemo(() => ({ close, size }), [close, size])

  return (
    <FabMenuContext.Provider value={context}>
      <FabMenuRoot
        ref={rootRef}
        {...mergeOverrides(slotProps?.root, { style, className })}
        onKeyDown={handleKeyDown}
        {...spaceProps}
      >
        <FabMenuList
          ref={listRef}
          id={listId}
          direction={direction}
          align={layout.align}
          maxWidth={layout.maxWidth === undefined ? undefined : maxWidth}
          maxHeight={layout.maxHeight === undefined ? undefined : maxHeight}
          {...slotProps?.list}
        >
          {items.map((item, index) => (
            <Zoom
              key={item.key}
              isShown={isOpen}
              shouldAppear={false}
              // The action next to the trigger comes quickest, the farthest last: a stack that unfolds.
              timeout={fabMenuItemTimeout(index, items.length, direction)}
            >
              {item}
            </Zoom>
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
