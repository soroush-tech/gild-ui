import { transition } from '@umber-style/motion'
import { alpha } from '@umber-style/core'
import { get } from '@soroush.tech/styled-system'
import type { PressableColor } from '../props/Pressable'
import type { SidebarAnchor, SidebarItemVariant, SidebarLayout } from '../props/Sidebar'
import type { SidebarItemSize } from '../props/SidebarItem'
import type { StyleTheme } from '../theme/themes'

/** The root's own props stay off the Pressable it styles. */
export const sidebarItemShouldForwardProp = (prop: string) =>
  prop !== 'anchor' &&
  prop !== 'layout' &&
  prop !== 'isSelected' &&
  prop !== 'itemVariant' &&
  prop !== 'size'

/** What the root's styles read. */
export interface SidebarItemRootStyleProps {
  anchor: SidebarAnchor
  layout: SidebarLayout
  isSelected?: boolean
  /**
   * Named apart from Pressable's own props so both reach the styled root: Pressable draws the
   * press feedback, this picks the resting look.
   */
  itemVariant: SidebarItemVariant
  size: SidebarItemSize
  color: PressableColor
  disabled?: boolean
}

type RootStyleProps = SidebarItemRootStyleProps & { theme: StyleTheme }

/**
 * The same density scale the rest of the library uses, so a rail lines up with the app's other
 * controls - but without a button's uppercase / bold / tracking, which a navigation label has no
 * business carrying.
 */
const densityStyles = ({ theme, size, layout }: RootStyleProps) => {
  const s = theme.sizes[size]
  // Stacked, the label is a caption under its icon and the item only needs room to breathe.
  if (layout === 'stacked') {
    return {
      paddingTop: theme.space[0.5],
      paddingBottom: theme.space[0.5],
      paddingLeft: 0,
      paddingRight: 0,
      fontSize: theme.fontSizes[0],
      lineHeight: 1.2,
      whiteSpace: 'nowrap' as const,
    }
  }
  return {
    paddingTop: theme.space[s.paddingTop],
    paddingBottom: theme.space[s.paddingBottom],
    paddingLeft: theme.space[s.paddingLeft],
    paddingRight: theme.space[s.paddingRight],
    fontSize: theme.fontSizes[s.fontSize],
    // Row height follows the padding alone, not the inherited leading.
    lineHeight: 1,
    // The rail animates its width, so for the whole transition the content is laid out against a
    // width narrower than it needs. Left to wrap, every label would break onto a second line, double
    // each row's height, and shift the rows below - then snap back once the rail finished. Nothing
    // wraps, so the row height is fixed and Sidebar's overflowX clips the not-yet-visible text
    // instead. Set here rather than on the label so custom `children` are covered too.
    whiteSpace: 'nowrap' as const,
  }
}

/**
 * Where the content sits along the row: pinned to the anchored edge, so the icon holds its position
 * while the rail opens and closes - or in the middle, stacked.
 */
export const sidebarItemJustify = ({
  anchor,
  layout,
}: Pick<SidebarItemRootStyleProps, 'anchor' | 'layout'>) => {
  if (layout === 'stacked') return 'center'
  return anchor === 'right' ? 'flex-end' : 'flex-start'
}

const layoutStyles = (props: SidebarItemRootStyleProps) => ({
  width: '100%',
  alignItems: 'center',
  justifyContent: sidebarItemJustify(props),
})

// A stacked item: the fill is the icon's pill, not the row, which carries the label's color.
const stackedStateStyles = ({
  theme,
  color,
  isSelected,
  itemVariant,
  disabled,
}: RootStyleProps) => {
  const { main } = theme.palette[color]
  return {
    border: `${theme.borderWidths.thin} solid transparent`,
    borderRadius: theme.radii.sq,
    color: isSelected ? main : get(theme, 'text.primary'),
    fontWeight: isSelected ? 600 : 400,
    '&:disabled, &[aria-disabled="true"]': { opacity: 0.5 },
    // The tint of a hovered row is on its pill.
    ...(disabled || itemVariant === 'plain'
      ? {}
      : {
          '&:hover [data-sidebar-pill]': {
            backgroundColor: alpha(main, isSelected ? 0.32 : 0.08),
          },
        }),
  }
}

/**
 * The resting look. Press feedback is Pressable's job - these add only the hover fade and the
 * selected state on top of it. A transparent border on the non-outlined variants keeps every item
 * the same size.
 */
const stateStyles = (props: RootStyleProps) => {
  const { theme, color, isSelected, itemVariant, layout, disabled } = props
  const { main } = theme.palette[color]
  if (layout === 'stacked') return stackedStateStyles(props)
  const outlined = itemVariant === 'outlined'
  const base = {
    border: `${theme.borderWidths.thin} solid ${
      outlined ? get(theme, 'border.light') : 'transparent'
    }`,
    borderRadius: theme.radii.sq,
    color: get(theme, 'text.primary'),
    // Two selectors: `:disabled` never matches the element Pressable renders by default, which
    // carries `aria-disabled` instead.
    '&:disabled, &[aria-disabled="true"]': { opacity: 0.5 },
  }
  // Suppressed rather than guarded by `:not(:disabled)`, which a non-form element defeats - the same
  // reason Pressable gates its press feedback on the prop.
  const hoverFill = (backgroundColor: ReturnType<typeof alpha>) =>
    disabled ? {} : { '&:hover': { backgroundColor } }

  // plain carries selection in the text color alone - no fill, no feedback.
  if (itemVariant === 'plain') {
    return { ...base, color: isSelected ? main : get(theme, 'text.primary') }
  }

  if (isSelected) {
    return {
      ...base,
      backgroundColor: alpha(main, 0.16),
      color: main,
      ...(outlined && { borderColor: main }),
      ...hoverFill(alpha(main, 0.24)),
      // Pressable's press tint is calibrated for an unfilled surface; a selected item is already
      // filled, so it needs a stronger one.
      ...(disabled ? {} : { '&:active': { backgroundColor: alpha(main, 0.24) } }),
    }
  }

  // Unselected items let Pressable's own press tint through untouched.
  return { ...base, ...hoverFill(alpha(main, 0.08)) }
}

/** The styles of the root, in the order they are written. */
export const sidebarItemStyles = [densityStyles, layoutStyles, stateStyles] as const

/** The pill's own props stay off its element. */
export const sidebarItemPillShouldForwardProp = (prop: string) =>
  prop !== 'isSelected' && prop !== 'itemVariant' && prop !== 'color'

/** What the pill's styles read. */
export interface SidebarItemPillStyleProps {
  theme: StyleTheme
  isSelected?: boolean
  itemVariant: SidebarItemVariant
  color: PressableColor
}

/** A stacked item's icon sits on a pill: the selected fill is there, and so is the hover tint. */
export const sidebarItemPillStyles = ({
  theme,
  color,
  isSelected,
  itemVariant,
}: SidebarItemPillStyleProps) => {
  const { main } = theme.palette[color]
  // plain carries selection in the text color alone - no pill fill.
  const isPlain = itemVariant === 'plain'
  return {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '3.5rem',
    height: '2rem',
    borderRadius: '1rem',
    ...transition({ property: 'background-color', duration: 150 }),
    backgroundColor: isSelected && !isPlain ? alpha(main, 0.24) : 'transparent',
  }
}
