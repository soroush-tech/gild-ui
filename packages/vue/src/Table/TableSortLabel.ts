import { defineComponent, h, type SlotsType } from 'vue'
import { styled } from '../styled'
import { declare, flag } from '../props'
import { mergeOverrides } from '../overrides'
import { Icon } from '../Icon'
import {
  resolveTableSortIconHidden,
  tableSortLabelIconShouldForwardProp,
  tableSortLabelIconStyles,
  tableSortLabelShouldForwardProp,
  tableSortLabelStyles,
  tableSortLabelSystemProps,
  type TableSortLabelStyleProps,
} from '@gild-ui/shared/styles/TableSortLabel'
import { injectTable } from './injectTable'
import type { TableSortLabelProps, TableSortLabelSlots } from './TableSortLabel.types'

// A lean inline button that inherits the cell's typography and color - the active column keeps the
// header's color; the icon alone signals sort state.
const SortLabelRoot = styled('button', {
  name: 'TableSortLabel',
  label: 'TableSortLabel',
  shouldForwardProp: tableSortLabelShouldForwardProp,
  systemProps: tableSortLabelSystemProps,
})<TableSortLabelStyleProps>(...tableSortLabelStyles)

const SortIcon = styled(Icon, {
  name: 'TableSortLabel',
  slot: 'icon',
  label: 'TableSortLabelIcon',
  shouldForwardProp: tableSortLabelIconShouldForwardProp,
})(...tableSortLabelIconStyles)

/**
 * The sort control of a column header: a button with the label and an arrow that turns for a
 * descending sort. Spread an entry of `useTableSort` on it (`v-bind="sort.name"`).
 */
export const TableSortLabel = defineComponent<
  TableSortLabelProps,
  Record<never, never>,
  string,
  SlotsType<TableSortLabelSlots>
>(
  (props, { attrs, slots }) => {
    const tableOf = injectTable()
    return () => {
      const { isActive = false, direction = 'asc', iconName = 'arrow_upward' } = props
      const { iconProps, slotProps } = props
      // Resolution: explicit prop → enclosing Table's context → default (hidden).
      const shouldHideSortIcon = resolveTableSortIconHidden(
        props.shouldHideSortIcon,
        tableOf().shouldHideSortIcon
      )
      // The attributes of the button, read as values: the engine takes `style` as a sheet entry.
      const { class: className, ...attributes }: Readonly<Record<string, unknown>> = attrs
      return h(
        SortLabelRoot,
        {
          isActive,
          shouldHideSortIcon,
          type: 'button',
          ...mergeOverrides(slotProps?.root, { style: props.style, class: className }),
          ...attributes,
        },
        () => [
          slots.default?.(),
          h(SortIcon, {
            name: iconName,
            size: '1em',
            color: 'inherit',
            isDescending: direction === 'desc',
            isActive,
            shouldHideSortIcon,
            ...iconProps,
            ...mergeOverrides({ style: iconProps?.style, className: 'sort-icon' }, slotProps?.icon),
          }),
        ]
      )
    }
  },
  {
    name: 'TableSortLabel',
    inheritAttrs: false,
    props: {
      ...declare('direction', 'iconName', 'iconProps', 'slotProps', 'style'),
      isActive: flag,
      shouldHideSortIcon: flag,
    },
    slots: {},
  }
)
