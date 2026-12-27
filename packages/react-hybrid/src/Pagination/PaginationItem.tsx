'use client'

import { dir } from '@umber-style/rtl'
import { themeDefault } from '@gild-ui/core/theme'
import { isPaginationEllipsis } from '@gild-ui/shared/styles/Pagination'
import {
  paginationGlyphTransform,
  paginationItemDimensions,
  paginationItemShouldForwardProp,
  paginationItemSystemProps,
  paginationNavIcons,
} from '@gild-ui/shared/styles/PaginationItem'
import { lengthInPoints } from '@gild-ui/shared/hybrid/theme'
import { TOUCH_TARGET, touchSlop } from '@gild-ui/shared/hybrid/touch'
import { BaseInline, BasePressable, BaseText } from '../base'
import { useTheme } from '../engine/styleEngine'
import { Icon } from '../Icon'
import { mergeOverrides } from '../style/overrides'
import { styled } from '../style/styled'
import { systemParsers } from '../style/systemProps'
import {
  paginationEllipsisStyles,
  paginationGlyphStyles,
  paginationItemStyles,
  paginationItemTextStyles,
  type PaginationItemStyleProps,
} from './PaginationItem.styles'
import type { PaginationItemProps } from '@gild-ui/react-core/Pagination/PaginationItem/PaginationItem.types'

const ItemRoot = styled(BasePressable, {
  name: 'PaginationItem',
  label: 'PaginationItem',
  shouldForwardProp: paginationItemShouldForwardProp,
  systemProps: systemParsers(paginationItemSystemProps),
})<PaginationItemStyleProps>(...paginationItemStyles)

// The page's text, in its own colour and size: a phone's text inherits neither.
const ItemText = styled(BaseText, {
  label: 'PaginationItemText',
  shouldForwardProp: paginationItemShouldForwardProp,
})<PaginationItemStyleProps>(paginationItemTextStyles)

// The first, previous, next and last glyphs point along the row: right to left they turn around, as
// the other glyphs of the library that point the way something goes.
const Glyph = styled(BaseInline, { label: 'PaginationGlyph' })(paginationGlyphStyles, {
  transform: dir(paginationGlyphTransform),
})

const Ellipsis = styled(BaseText, {
  name: 'PaginationItem',
  slot: 'ellipsis',
  label: 'PaginationEllipsis',
  shouldForwardProp: paginationItemShouldForwardProp,
  systemProps: systemParsers(paginationItemSystemProps),
})<PaginationItemStyleProps>(...paginationEllipsisStyles)

/**
 * One item of a pagination: a page, a control that moves (first, previous, next, last, with its glyph),
 * or an ellipsis, which no one presses. A `button` on the web (or the element `as` names, a router's
 * link), the platform's pressable on a phone. Its props are `@gild-ui/react`'s.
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
  as,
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
        as={as}
        size={size}
        {...ellipsisRest}
        {...mergeOverrides(slotProps?.ellipsis, { style, className })}
      >
        ...
      </Ellipsis>
    )
  }
  const look = { isSelected, color, variant, shape, size }
  const resolvedSize = size ?? themeDefault(theme, 'size', 'md')
  // On a phone, a fingertip tall: the press is felt above and below it. Not wider than it is drawn - the
  // pages of a row sit a hairline apart, and a wider area would take the presses of the next one.
  const side = lengthInPoints(paginationItemDimensions[resolvedSize] ?? paginationItemDimensions.md)
  return (
    <ItemRoot
      as={as}
      // A router's link in its place is a link to the screen reader, not a button.
      role={as === undefined ? undefined : 'link'}
      {...look}
      isDisabled={disabled}
      disabled={disabled}
      aria-current={isSelected ? 'page' : undefined}
      hitSlop={touchSlop(TOUCH_TARGET, side)}
      {...rest}
      {...mergeOverrides(slotProps?.root, { style, className })}
    >
      {type === 'page' ? (
        <ItemText {...look}>{page}</ItemText>
      ) : (
        <Glyph>
          <Icon
            name={paginationNavIcons[type]}
            // The glyph follows the item's density: a size a theme adds takes `md`.
            size={Object.hasOwn(theme.icon, resolvedSize) ? resolvedSize : 'md'}
            color="primary"
          />
        </Glyph>
      )}
    </ItemRoot>
  )
}
