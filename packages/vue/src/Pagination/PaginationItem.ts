import { defineComponent, h, type SlotsType } from 'vue'
import { dir } from '@umber-style/rtl'
import { styled } from '../styled'
import { declare, flag } from '../props'
import { mergeOverrides } from '../overrides'
import { Icon } from '../Icon'
import {
  paginationEllipsisStyles,
  paginationGlyphTransform,
  paginationItemShouldForwardProp,
  paginationItemStyles,
  paginationItemSystemProps,
  paginationNavIcons,
} from '@gild-ui/shared/styles/PaginationItem'
import { isPaginationEllipsis } from '@gild-ui/shared/styles/Pagination'
import type { PaginationItemProps, PaginationItemSlots } from './PaginationItem.types'

// The first, previous, next and last glyphs point along the row: right to left they turn around, as
// the other glyphs of the library that point the way something goes.
const mirroredGlyphs = { '& svg': { transform: dir(paginationGlyphTransform) } }

const ItemRoot = styled('button', {
  name: 'PaginationItem',
  label: 'PaginationItem',
  shouldForwardProp: paginationItemShouldForwardProp,
  systemProps: paginationItemSystemProps,
})(...paginationItemStyles, mirroredGlyphs)

const Ellipsis = styled('span', {
  name: 'PaginationItem',
  slot: 'ellipsis',
  label: 'PaginationEllipsis',
  shouldForwardProp: paginationItemShouldForwardProp,
  systemProps: paginationItemSystemProps,
})(...paginationEllipsisStyles)

/**
 * One item of a pagination: a page (its `page` slot), a control that moves - first, previous, next,
 * last, with its glyph - or an ellipsis, which no one presses.
 */
export const PaginationItem = defineComponent<
  PaginationItemProps,
  Record<never, never>,
  string,
  SlotsType<PaginationItemSlots>
>(
  (props, { attrs, slots }) => {
    // The attributes of the element, read as values: the engine takes `style` as a sheet entry.
    const attributes: Readonly<Record<string, unknown>> = attrs
    return () => {
      // undefined color/variant/shape/size resolve to theme.defaults in the styles.
      const { type = 'page', isSelected = false, color, variant, shape, size, as, style } = props
      const { slotProps } = props
      if (isPaginationEllipsis(type)) {
        const { onClick: _onClick, ...ellipsisAttributes } = attributes
        return h(
          Ellipsis,
          {
            as,
            size,
            ...ellipsisAttributes,
            ...mergeOverrides(slotProps?.ellipsis, { style, class: attributes.class }),
          },
          () => '...'
        )
      }
      return h(
        ItemRoot,
        {
          as,
          type: as === undefined ? 'button' : undefined,
          isSelected,
          color,
          variant,
          shape,
          size,
          'aria-current': isSelected ? 'page' : undefined,
          disabled: props.disabled,
          ...attributes,
          ...mergeOverrides(slotProps?.root, { style, class: attributes.class }),
        },
        () =>
          type === 'page'
            ? slots.page?.()
            : h(Icon, { name: paginationNavIcons[type], size: '1.25em', color: 'inherit' })
      )
    }
  },
  {
    name: 'PaginationItem',
    inheritAttrs: false,
    props: {
      ...declare('type', 'color', 'variant', 'shape', 'size', 'as', 'style', 'slotProps'),
      isSelected: flag,
      disabled: flag,
    },
    slots: {},
  }
)
