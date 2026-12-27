import type { PressableProps } from 'react-native'
import { alpha, at, state } from '@umber-style/react-native'
import { dir } from '@umber-style/rtl'
import { get, space } from '@soroush.tech/styled-system'
import { themeDefault } from '@gild-ui/core/theme'
import { TOUCH_TARGET, touchSlop } from '@gild-ui/shared/hybrid/touch'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import { mergeOverrides } from '../platform/overrides'
import { styled } from '@gild-ui/react-core/style/styled'
import { Icon } from '../Icon'
import { isPaginationEllipsis } from '@gild-ui/shared/styles/Pagination'
import {
  paginationGlyphTransform,
  paginationItemShouldForwardProp,
  paginationNavIcons,
  type PaginationItemStyleProps,
} from '@gild-ui/shared/styles/PaginationItem'
import type { PaginationItemSize } from '@gild-ui/shared/props/PaginationItem'
import type { StyleTheme } from '@gild-ui/shared/theme/themes'
import type { PaginationItemProps } from '@gild-ui/react-core/Pagination/PaginationItem/PaginationItem.types'

// The phone's PaginationItem, over the same props as the web's: a platform `Pressable`, a button to
// the screen reader, with the page's text in it or the glyph of a control, and an ellipsis as a text
// no one presses. The web's sides are in `rem`, which a phone has not: here they are the points they
// measure at the default size of text. The current page is selected in its `accessibilityState` (a
// phone's screen reader has no `aria-current`); the hover is its pressed look; the focus ring and the transitions have no
// phone form.

/** The side of an item for each density token, in points; a size a theme adds takes the `md` side. */
const SIDES: Partial<Record<PaginationItemSize, number>> & Record<'md', number> = {
  sm: 28,
  md: 32,
  lg: 40,
}

type ItemStyleProps = PaginationItemStyleProps

/** The values the item and its text resolve from the props and the theme. */
const resolve = ({ theme, size, color, variant, shape }: ItemStyleProps) => ({
  size: size ?? themeDefault(theme, 'size', 'md'),
  palette: theme.palette[color ?? themeDefault(theme, 'color', 'primary')],
  isOutlined: (variant ?? themeDefault(theme, 'paginationVariant', 'text')) === 'outlined',
  isRounded: (shape ?? themeDefault(theme, 'paginationShape', 'circular')) === 'rounded',
})

const sideOf = (size: PaginationItemSize) => SIDES[size] ?? SIDES.md

// The look props stay off the platform view, which knows `color` as a prop of its own.
const isViewProp = (prop: string) => paginationItemShouldForwardProp(prop) && prop !== 'color'

// The selected page is told to the screen reader in the platform's state of the element.
type ItemRootProps = Omit<ItemStyleProps, 'theme'> &
  Pick<PressableProps, 'hitSlop'> & { accessibilityState?: { selected: boolean } }

const ItemRoot = styled('button', {
  name: 'PaginationItem',
  label: 'PaginationItem',
  shouldForwardProp: isViewProp,
  systemProps: [space],
})<ItemRootProps>((props: ItemStyleProps) => {
  const { theme, isSelected } = props
  const { size, palette, isOutlined, isRounded } = resolve(props)
  const side = sideOf(size)
  let borderColor = 'transparent'
  if (isOutlined) borderColor = isSelected ? palette.main : get(theme, 'border.light')
  return {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: side,
    height: side,
    borderRadius: isRounded ? theme.radii[themeDefault(theme, 'borderRadius', 'md')] : 9999,
    borderWidth: theme.borderWidths.thin,
    borderColor,
    backgroundColor: isSelected ? palette.main : 'transparent',
    // The root names the states it reads, so the platform's Pressable reports them.
    ...at(state('pressed'), {
      backgroundColor: isSelected ? palette.dark : alpha(palette.main, 0.08),
    }),
    ...at(state('disabled'), { opacity: 0.5 }),
  }
})

// A text's color and size are its own on a phone.
const textStyles = (props: ItemStyleProps) => {
  const { theme, isSelected } = props
  const { size, palette } = resolve(props)
  return {
    color: isSelected ? palette.contrastText : get(theme, 'text.primary'),
    fontSize: theme.fontSizes[theme.sizes[size].fontSize],
  }
}

const ItemText = styled('span', {
  label: 'PaginationItemText',
  shouldForwardProp: isViewProp,
})<Omit<ItemStyleProps, 'theme'>>(textStyles)

// The first, previous, next and last glyphs point along the row: right to left they turn around.
const Glyph = styled('div', { label: 'PaginationGlyph' })({
  transform: dir(paginationGlyphTransform),
})

const Ellipsis = styled('span', {
  name: 'PaginationItem',
  slot: 'ellipsis',
  label: 'PaginationEllipsis',
  shouldForwardProp: isViewProp,
  systemProps: [space],
})<{ size?: PaginationItemSize }>(({
  theme,
  size,
}: {
  theme: StyleTheme
  size?: PaginationItemSize
}) => {
  const resolved = size ?? themeDefault(theme, 'size', 'md')
  const side = sideOf(resolved)
  return {
    minWidth: side,
    height: side,
    lineHeight: side,
    textAlign: 'center',
    color: get(theme, 'text.secondary'),
    fontSize: theme.fontSizes[theme.sizes[resolved].fontSize],
  }
})

/**
 * One item of a pagination: a page, a control that moves - first, previous, next, last, with its
 * glyph - or an ellipsis, which no one presses.
 */
export function PaginationItem({
  type = 'page',
  page,
  isSelected = false,
  // undefined color/variant/shape/size resolve to theme.defaults in the styles.
  color,
  variant,
  shape,
  size,
  disabled = false,
  // A phone has one kind of pressable.
  as: _as,
  style,
  className,
  slotProps,
  ...rest
}: Readonly<PaginationItemProps>) {
  const theme = useTheme()
  if (isPaginationEllipsis(type)) {
    const { onClick: _onClick, ...ellipsisRest } = rest
    return (
      <Ellipsis
        size={size}
        {...ellipsisRest}
        {...mergeOverrides(slotProps?.ellipsis, { style, className })}
      >
        ...
      </Ellipsis>
    )
  }
  const look = { isSelected, color, variant, shape, size }
  // A fingertip tall: the press is felt above and below it. Not wider than it is drawn - the pages of a
  // row sit a hairline apart, and a wider area would take the presses of the next one.
  const side = sideOf(size ?? themeDefault(theme, 'size', 'md'))
  return (
    <ItemRoot
      role="button"
      {...look}
      disabled={disabled}
      hitSlop={touchSlop(TOUCH_TARGET, side)}
      accessibilityState={{ selected: isSelected }}
      {...rest}
      {...mergeOverrides(slotProps?.root, { style, className })}
    >
      {type === 'page' ? (
        <ItemText {...look}>{page}</ItemText>
      ) : (
        <Glyph>
          <Icon name={paginationNavIcons[type]} size={20} color="primary" />
        </Glyph>
      )}
    </ItemRoot>
  )
}
