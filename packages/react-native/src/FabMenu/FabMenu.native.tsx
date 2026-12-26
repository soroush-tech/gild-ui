import {
  Children,
  cloneElement,
  Fragment,
  isValidElement,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from 'react'
import { Dimensions, type LayoutChangeEvent } from 'react-native'
import { dir } from '@umber-style/rtl'
import { mergeOverrides } from '../platform/overrides'
import { styled } from '@gild-ui/react-core/style/styled'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import { useDefaultProps } from '@gild-ui/react-core/theme/hooks/useDefaultProps'
import { FabMenuContext } from '@gild-ui/react-core/FabMenu/FabMenuContext'
import { splitAttributes } from '@gild-ui/shared/dom/splitAttributes'
import {
  fabMenuAskedLayout,
  fabMenuIsRow,
  fabMenuItemTimeout,
  fabMenuLayout,
  fabMenuRootShouldForwardProp,
  fabMenuSpacing,
  fabMenuSystemProps,
  isSameFabMenuLayout,
  type FabMenuLayout,
} from '@gild-ui/shared/styles/FabMenu'
import type { FabMenuProps } from '@gild-ui/react-core/FabMenu/FabMenu/FabMenu.types'
import type { StyleTheme } from '@gild-ui/shared/theme/themes'
import { Fab } from '../Fab'
import { Icon } from '../Icon'
import { Zoom } from '../Zoom'

// The phone's FabMenu, over the same props as the web's: the trigger, a `Fab`, and its actions, laid
// out against it out of the flow - a column above or below it, or a row beside it - zooming in as it
// opens. Where they go is the web's, worked out from the room each side of the trigger has in the
// window: the trigger is measured in the window (`measureInWindow`) as it opens and as the window
// changes. A phone has no keys to walk the actions with, no press away to listen for and no focus to
// give back: the trigger and the actions close it.

/** What the native view of the trigger measures itself with. */
interface Measurable {
  measureInWindow?: (
    callback: (x: number, y: number, width: number, height: number) => void
  ) => void
}

/** The layout of each direction: the side with more room is the window's, which is a page's start or end by its direction. */
interface Layouts {
  ltr: FabMenuLayout
  rtl: FabMenuLayout
}

const FabMenuRoot = styled('div', {
  name: 'FabMenu',
  label: 'FabMenu',
  shouldForwardProp: fabMenuRootShouldForwardProp,
  systemProps: fabMenuSystemProps,
})({ position: 'relative', alignSelf: 'flex-start', flexDirection: 'row' })

// One layout's style, as the web's: a page's start and end are `start` and `end` of a native view.
const listStyle = (
  theme: StyleTheme,
  { direction, align, maxWidth }: FabMenuLayout
): Record<string, string | number> => {
  const gap = theme.space[1]
  if (fabMenuIsRow(direction)) {
    const side = direction === 'left' ? 'end' : 'start'
    return {
      flexDirection: 'row',
      top: 0,
      bottom: 0,
      alignItems: 'center',
      [side]: '100%',
      [side === 'end' ? 'marginEnd' : 'marginStart']: gap,
    }
  }
  return {
    flexDirection: 'column',
    [direction === 'up' ? 'bottom' : 'top']: '100%',
    [direction === 'up' ? 'marginBottom' : 'marginTop']: gap,
    [align]: 0,
    alignItems: align === 'end' ? 'flex-end' : 'flex-start',
    ...(maxWidth !== undefined && { maxWidth }),
  }
}

// The list: each property is the one of the direction the page reads in (`dir()`), which leaves
// out of a direction what its layout has not.
const FabMenuList = styled('div', {
  name: 'FabMenu',
  slot: 'list',
  label: 'FabMenuList',
  shouldForwardProp: (prop) => prop !== 'layouts',
})<{ layouts: Layouts; onLayout: (event: LayoutChangeEvent) => void }>(({
  theme,
  layouts,
}: {
  theme: StyleTheme
  layouts: Layouts
}) => {
  const ltr = listStyle(theme, layouts.ltr)
  const rtl = listStyle(theme, layouts.rtl)
  const keys = new Set([...Object.keys(ltr), ...Object.keys(rtl)])
  return {
    position: 'absolute',
    gap: theme.space[1],
    ...Object.fromEntries(
      [...keys].map((key) => [
        key,
        ltr[key] === rtl[key]
          ? ltr[key]
          : dir({
              ...(key in ltr && { ltr: ltr[key] }),
              ...(key in rtl && { rtl: rtl[key] }),
            }),
      ])
    ),
  }
})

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

const asked = (
  direction: NonNullable<FabMenuProps['direction']>,
  align: FabMenuProps['align']
) => ({
  ltr: fabMenuAskedLayout(direction, align),
  rtl: fabMenuAskedLayout(direction, align),
})

/**
 * @description A `Fab` that opens a stack of actions - extended pills, each a `FabMenuItem` - from
 * one corner of a screen. The trigger says whether it is open (`aria-expanded`), its icon turning
 * to a close one while open; the actions zoom in over `theme.transitions`. Choosing an action, or
 * the trigger again, closes it. Where it floats is the screen's.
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
  const theme = useTheme()
  const dp = useDefaultProps('FabMenu')
  const direction = directionProp ?? dp.direction ?? 'up'
  const align = alignProp ?? dp.align
  const size = sizeProp ?? dp.size ?? 'md'
  const [ownOpen, setOwnOpen] = useState(defaultOpen)
  const isOpen = isOpenProp ?? ownOpen
  const triggerRef = useRef<HTMLButtonElement>(null)
  // A row's own width, read while it is drawn as a row: as a column it is the column's.
  const rowWidth = useRef(0)
  const { margin, gap } = fabMenuSpacing(theme.space)

  // Both are asked only from what is shown for it: a closed trigger opens, an open menu closes.
  const open = (event: unknown) => {
    setOwnOpen(true)
    onOpen?.(event as Event)
  }
  const close = useCallback(
    (event: unknown) => {
      setOwnOpen(false)
      onClose?.(event as Event)
    },
    [onClose]
  )

  const items = getItems(children)
  const [measured, setMeasured] = useState<Layouts>(() => asked(direction, align))
  // Closing keeps the layout last measured, so the actions leave from where they were; a closed menu
  // asked for another direction or align takes it as asked, and an open one is measured again.
  const [measuredFor, setMeasuredFor] = useState({ direction, align })
  if (measuredFor.direction !== direction || measuredFor.align !== align) {
    setMeasuredFor({ direction, align })
    if (!isOpen) setMeasured(asked(direction, align))
  }
  // Measured as it opens and as the window changes: the trigger in the window, for each direction.
  useEffect(() => {
    if (!isOpen) return undefined
    const measure = () =>
      (triggerRef.current as Measurable | null)?.measureInWindow?.((x, y, width, height) => {
        const measures = {
          direction,
          align,
          trigger: { left: x, right: x + width, top: y, bottom: y + height },
          window: Dimensions.get('window'),
          rowWidth: () => rowWidth.current,
          // A column is not scrolled on a phone: its height is not limited.
          columnHeight: () => 0,
          margin,
          gap,
        }
        const next = {
          ltr: fabMenuLayout({ ...measures, isRtl: false }),
          rtl: fabMenuLayout({ ...measures, isRtl: true }),
        }
        setMeasured((current) =>
          isSameFabMenuLayout(current.ltr, next.ltr) && isSameFabMenuLayout(current.rtl, next.rtl)
            ? current
            : next
        )
      })
    measure()
    const subscription = Dimensions.addEventListener('change', measure)
    return () => subscription.remove()
  }, [isOpen, direction, align, items.length, margin, gap])
  const layouts = measured

  // The trigger's icon turns to a close one while the menu is open.
  const triggerIcon = isOpen
    ? (closeIcon ?? <Icon name="close" color="inherit" />)
    : (icon ?? <Icon name="add" color="inherit" />)
  const isExtended = label !== undefined
  const context = useMemo(() => ({ close, size }), [close, size])

  return (
    <FabMenuContext.Provider value={context}>
      <FabMenuRoot {...mergeOverrides(slotProps?.root, { style, className })} {...spaceProps}>
        <FabMenuList
          layouts={layouts}
          onLayout={({ nativeEvent: { layout } }: LayoutChangeEvent) => {
            // Drawn as a row in either direction.
            if (fabMenuIsRow(layouts.ltr.direction) && fabMenuIsRow(layouts.rtl.direction))
              rowWidth.current = layout.width
          }}
          {...mergeOverrides(slotProps?.list)}
        >
          {items.map((item, index) => (
            <Zoom
              key={item.key}
              isShown={isOpen}
              shouldAppear={false}
              // The action next to the trigger comes quickest, the farthest last.
              timeout={fabMenuItemTimeout(index, items.length, layouts.ltr.direction)}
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
          onClick={(event) => (isOpen ? close(event) : open(event))}
        >
          {isExtended ? label : triggerIcon}
        </Fab>
      </FabMenuRoot>
    </FabMenuContext.Provider>
  )
}
