import { transition, transitions } from '@umber-style/motion'
import { get, space } from '@soroush.tech/styled-system'
import { createShouldForwardProp, props } from './shouldForwardProp'
import type { StyleTheme } from '../theme/themes'

/** The label's state stays off the element. */
export const tableSortLabelShouldForwardProp = createShouldForwardProp([
  ...props,
  'isActive',
  'shouldHideSortIcon',
])

/** The style props of the label, after the theme's overrides. */
export const tableSortLabelSystemProps = [space]

/** What the styles of a label and of its icon read. */
export interface TableSortLabelStyleProps {
  isActive?: boolean
  shouldHideSortIcon?: boolean
}

/**
 * Whether the icon of an inactive column is hidden: the label's own `shouldHideSortIcon`, else its
 * table's, else hidden.
 */
export const resolveTableSortIconHidden = (own?: boolean, table?: boolean): boolean =>
  own ?? table ?? true

/**
 * The icon's opacity: active → fully opaque · inactive + hidden → invisible (a press, hover or focus
 * reveals it) · inactive + visible → dimmed.
 */
export const tableSortIconOpacity = ({
  isActive,
  shouldHideSortIcon,
}: TableSortLabelStyleProps) => {
  if (isActive) return 1
  return shouldHideSortIcon ? 0 : 0.5
}

/** The opacity a hidden icon is revealed at (hover, focus, a press): dimmed, as an inactive one. */
export const TABLE_SORT_ICON_REVEALED_OPACITY = 0.5

/**
 * The styles of the label, in order: a lean inline button that inherits the cell's typography and
 * color - the active column keeps the header's color; the icon alone signals sort state.
 */
export const tableSortLabelStyles = [
  {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.25rem',
    padding: 0,
    border: 'none',
    background: 'transparent',
    cursor: 'pointer',
    color: 'inherit',
    font: 'inherit',
  },
  ({ theme }: { theme?: StyleTheme }) => ({
    '&:focus-visible': {
      outline: `2px solid ${get(theme, 'palette.primary.main')}`,
      outlineOffset: '2px',
    },
  }),
  // When the inactive icon is hidden, hover/focus reveals it (dimmed); the active icon stays fully
  // opaque and needs no reveal.
  ({ isActive, shouldHideSortIcon }: TableSortLabelStyleProps) =>
    !isActive && shouldHideSortIcon
      ? {
          '&:hover .sort-icon, &:focus-visible .sort-icon': {
            opacity: TABLE_SORT_ICON_REVEALED_OPACITY,
          },
        }
      : {},
] as const

/**
 * The icon's own props stay off the Icon. `isDescending`, not `direction`: SVG elements have a native
 * `direction` attribute that clashes with a custom string prop of the same name. A filter of one
 * argument: every other prop is the Icon's to take.
 */
export const tableSortLabelIconShouldForwardProp = (prop: string): boolean =>
  prop !== 'isDescending' && prop !== 'isActive' && prop !== 'shouldHideSortIcon'

/** What the styles of the icon read. */
export interface TableSortIconStyleProps extends TableSortLabelStyleProps {
  isDescending?: boolean
}

/** The styles of the icon, in order: it turns over for a descending sort, and fades by its state. */
export const tableSortLabelIconStyles = [
  transitions([
    transition({ property: 'transform', duration: 200, easing: 'ease' }),
    transition({ property: 'opacity', duration: 200, easing: 'ease' }),
  ]),
  ({ isDescending }: TableSortIconStyleProps) => ({
    transform: isDescending ? 'rotate(180deg)' : 'none',
  }),
  (props: TableSortIconStyleProps) => ({ opacity: tableSortIconOpacity(props) }),
] as const
