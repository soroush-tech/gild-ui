import { themeDefault } from '@gild-ui/core/theme'
import type {
  PaginationItemColor,
  PaginationItemShape,
  PaginationItemSize,
  PaginationItemVariant,
} from '@gild-ui/shared/props/PaginationItem'
import { lengthInPoints } from '@gild-ui/shared/hybrid/theme'
import { paginationItemDimensions } from '@gild-ui/shared/styles/PaginationItem'
import {
  alpha,
  at,
  state,
  transition,
  transitions,
  type SharedStyleFunction,
  type SharedStyleObject,
  type StyleTheme,
} from '../engine/styleEngine'
import { focusRing, namesStates, onState } from '../style/states'

/** What the styles of an item, its text and an ellipsis read: the props as given, resolved here against the theme. */
export interface PaginationItemStyleProps {
  isSelected?: boolean
  isDisabled?: boolean
  color?: PaginationItemColor
  variant?: PaginationItemVariant
  shape?: PaginationItemShape
  size?: PaginationItemSize
}

type ItemStyle = SharedStyleFunction<StyleTheme, PaginationItemStyleProps>

/** The values the styles resolve from the props and the theme: `theme.defaults`, then the literal. */
const resolve = (theme: StyleTheme, props: PaginationItemStyleProps) => ({
  size: props.size ?? themeDefault(theme, 'size', 'md'),
  palette: theme.palette[props.color ?? themeDefault(theme, 'color', 'primary')],
  isOutlined: (props.variant ?? themeDefault(theme, 'paginationVariant', 'text')) === 'outlined',
  isRounded: (props.shape ?? themeDefault(theme, 'paginationShape', 'circular')) === 'rounded',
})

/** The side of an item for a density token: the `md` side for a size a theme adds. */
const sideOf = (size: PaginationItemSize) =>
  paginationItemDimensions[size] ?? paginationItemDimensions.md

/**
 * The side of an item (or an ellipsis) and its font size, by its density token: the web's side in
 * `rem`, a phone's in the points it measures at the default size of text.
 */
const itemSize: ItemStyle = ({ theme, ...props }) => {
  const { size } = resolve(theme, props)
  const side = sideOf(size)
  return {
    fontSize: theme.fontSizes[theme.sizes[size].fontSize],
    web: { minWidth: side, height: side },
    native: { minWidth: lengthInPoints(side), height: lengthInPoints(side) },
  }
}

/**
 * Named, so a phone's pressable reports the pointer over it, the press and the keyboard's focus to the
 * styles, which read them in a function.
 */
const itemStates: SharedStyleObject = namesStates('hovered', 'pressed', 'focused')

/** A button with none of its own chrome, its content centred in a row. */
const itemBase: SharedStyleObject = {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
  margin: 0,
  padding: 0,
  borderStyle: 'solid',
  cursor: 'pointer',
  ...transitions(
    ['background-color', 'color', 'border-color'].map((property) =>
      transition({ property, duration: 150, easing: 'ease' })
    )
  ),
  web: {
    appearance: 'none',
    display: 'inline-flex',
    fontFamily: 'inherit',
    ...at(state('disabled'), { cursor: 'not-allowed' }),
  },
}

/**
 * The item's side, its corners and its colours: the selected page filled with its colour, the others
 * text, tinted under the pointer and while pressed (its `dark` shade on the selected page); a border in
 * `outlined`; faded while disabled.
 */
const itemLook: ItemStyle = ({ theme, isSelected, isDisabled, ...props }) => {
  const { palette, isOutlined, isRounded } = resolve(theme, props)
  const tint = isSelected ? palette.dark : alpha(palette.main, 0.08)
  let borderColor: string | undefined = 'transparent'
  if (isOutlined) borderColor = isSelected ? palette.main : theme.border.light
  return {
    borderRadius: isRounded ? theme.radii[themeDefault(theme, 'borderRadius', 'md')] : 9999,
    borderWidth: theme.borderWidths.thin,
    borderColor,
    backgroundColor: isSelected ? palette.main : 'transparent',
    // The text's own colour on a phone; the web's root has it too, for what an app puts in `page`.
    web: { color: isSelected ? palette.contrastText : theme.text.primary },
    ...(!isDisabled && onState('hovered', { backgroundColor: tint })),
    ...(!isDisabled && onState('pressed', { backgroundColor: tint })),
    ...(isDisabled && { opacity: 0.5 }),
  }
}

/** The keyboard's focus ring, in the theme's primary colour. */
const itemFocus: ItemStyle = ({ theme }) => focusRing(theme.palette.primary.main, 2)

/** The styles of an item, in the order they are written. */
export const paginationItemStyles = [itemStates, itemBase, itemSize, itemLook, itemFocus] as const

/** The page's text: its colour and size are its own, as a phone's text inherits none. */
export const paginationItemTextStyles = ({
  theme,
  isSelected,
  ...props
}: PaginationItemStyleProps & { theme: StyleTheme }): SharedStyleObject => {
  const { size, palette } = resolve(theme, props)
  return {
    color: isSelected ? palette.contrastText : theme.text.primary,
    fontSize: theme.fontSizes[theme.sizes[size].fontSize],
  }
}

/** The glyph of a control: in a row, and it turns around right to left (`dir()`, in the component). */
export const paginationGlyphStyles: SharedStyleObject = {
  flexDirection: 'row',
  web: { display: 'inline-flex' },
}

/** An ellipsis's dots: centred, in the secondary text colour. */
const ellipsisLook: ItemStyle = ({ theme, ...props }) => {
  const { size } = resolve(theme, props)
  return {
    textAlign: 'center',
    color: theme.text.secondary,
    web: { display: 'inline-flex', alignItems: 'center', justifyContent: 'center' },
    // A phone's text is centred along the line by its height.
    native: { lineHeight: lengthInPoints(sideOf(size)) },
  }
}

/** The styles of an ellipsis, in order: as large as an item, its dots centred. */
export const paginationEllipsisStyles = [itemSize, ellipsisLook] as const
