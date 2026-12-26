import { themeDefault } from '@gild-ui/core/theme'
import type { PaletteColor } from '@gild-ui/core/theme'
import type {
  TableAlign,
  TableBorderColorToken,
  TableCellPadding,
} from '@gild-ui/shared/props/Table'
import type { TableCellAlign, TableCellVariant } from '@gild-ui/shared/props/TableCell'
import {
  TABLE_SORT_ICON_REVEALED_OPACITY,
  tableSortIconOpacity,
} from '@gild-ui/shared/styles/TableSortLabel'
import {
  at,
  state,
  transition,
  transitions,
  type SharedStyleFunction,
  type SharedStyleObject,
  type StyleTheme,
} from '../engine/styleEngine'
import { focusRing, namesStates, onState } from '../style/states'

type ThemeStyle<Props = object> = SharedStyleFunction<StyleTheme, Props>
type ThemeSize = keyof StyleTheme['sizes']

// The styles of the Table family, for both platforms. The web keeps a table's own layout (`table`,
// `tr`, `td`) and its cascade (the border colour, the alignment, the colour of the text); a phone has
// no table layout and inherits nothing, so its rows are rows of views, each cell a share of its row, and
// what the web cascades is handed down (`TableLook`, `TextScope`).

/** What the styles of the table read. */
export interface TableRootStyleProps {
  borderRadius?: unknown
  borderColor?: TableBorderColorToken
  tableAlign?: TableAlign
  /** The width of the `TableContainer` around it, on a phone: the table's least width. */
  fillWidth?: number
}

/**
 * The table: framed in its border colour, which every border inside it takes on the web; with a radius
 * the web's cells are laid apart (`border-collapse` defeats a radius) and the corners clipped. A phone's
 * table is a column of rows, as wide as the container around it at least.
 */
export const tableRootStyles: ThemeStyle<TableRootStyleProps> = ({
  theme,
  borderRadius,
  borderColor = 'light',
  tableAlign,
  fillWidth,
}) => {
  const color = theme.border[borderColor]
  return {
    borderWidth: theme.borderWidths.thin,
    borderStyle: 'solid',
    borderColor: color,
    ...(borderRadius ? { overflow: 'hidden' } : {}),
    web: {
      width: '100%',
      ...(borderRadius
        ? { borderCollapse: 'separate', borderSpacing: 0 }
        : { borderCollapse: 'collapse' }),
      '& :where(thead, tbody, tfoot, tr, td, th)': { borderColor: color },
      ...(tableAlign && { textAlign: tableAlign }),
    },
    native: {
      flexDirection: 'column',
      ...(fillWidth !== undefined && { minWidth: fillWidth }),
    },
  }
}

/** The scroll view of a phone's table with a sticky header: its sections, the head kept at the top. */
export const tableSectionsStyles: SharedStyleObject = { flexGrow: 0 }

/** A `TableContainer`: a wide table scrolls sideways in it; on the web a bounded height scrolls it down too. */
export const tableContainerStyles: SharedStyleObject = {
  // The web's container scrolls both ways as a `div` of `overflow-x: auto` does, so a sticky head sticks.
  web: { overflowY: 'visible' },
  native: { flexGrow: 0 },
}

/** Where a phone's cell lays its content along its row, for each alignment. */
const JUSTIFY = {
  left: 'flex-start',
  center: 'center',
  right: 'flex-end',
  justify: 'flex-start',
} as const

/** What the styles of a cell read. */
export interface TableCellStyleProps {
  /** Its variant, resolved from its section: the theme's `variants` of `TableCell` match it. */
  variant: TableCellVariant
  size: ThemeSize
  cellPadding?: TableCellPadding
  cellAlign?: TableCellAlign
  hasEllipsis?: boolean
  isSticky?: boolean
  /** The columns it spans: its share of its row, on a phone. */
  span: number
  /** Its alignment resolved against the table's, on a phone. */
  rowAlign: TableAlign
  /** The colour of its row divider, the table's border colour, on a phone. */
  dividerColor?: string
}

/** The padding of a cell: its size's, or none. */
const cellPaddingOf = (theme: StyleTheme, size: ThemeSize, cellPadding: TableCellPadding) => {
  const preset = theme.sizes[size]
  // A size's padding is a step of the scale, never its `auto`, which padding does not take.
  type PaddingStep = Exclude<keyof StyleTheme['space'], 'auto'>
  const pad = (step: PaddingStep) => (cellPadding === 'none' ? 0 : theme.space[step])
  return {
    paddingTop: pad(preset.paddingTop as PaddingStep),
    paddingBottom: pad(preset.paddingBottom as PaddingStep),
    paddingLeft: pad(preset.paddingLeft as PaddingStep),
    paddingRight: pad(preset.paddingRight as PaddingStep),
  }
}

/**
 * A cell: padded by its size, over a row divider; a sticky head cell is opaque, so the rows scrolled
 * under it do not show through. On the web it is a `td` or a `th` of the table's layout, in its size's
 * text, aligned and clipped as asked, its divider in the table's colour by the cascade. On a phone it
 * takes a share of its row (its `colSpan`), its content laid by its alignment; its text is the scope's.
 */
export const tableCellStyles: ThemeStyle<TableCellStyleProps> = ({
  theme,
  size,
  cellPadding = 'normal',
  cellAlign = 'inherit',
  hasEllipsis,
  isSticky,
  span,
  rowAlign,
  dividerColor,
}) => ({
  ...cellPaddingOf(theme, size, cellPadding),
  borderBottomWidth: theme.borderWidths.thin,
  ...(isSticky && { backgroundColor: theme.background.paper }),
  web: {
    fontSize: theme.fontSizes[theme.sizes[size].fontSize],
    borderBottomStyle: 'solid',
    ...(isSticky && { position: 'sticky', top: 0 }),
    ...(hasEllipsis && { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }),
    textAlign: cellAlign,
  },
  native: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: JUSTIFY[rowAlign],
    flexGrow: span,
    flexShrink: 1,
    flexBasis: 0,
    minWidth: 0,
    borderBottomColor: dividerColor,
  },
})

/** What the styles of a row read. */
export interface TableRowStyleProps {
  color?: PaletteColor
  isHoverable?: boolean
  isSelected?: boolean
}

/** The look of a row: a phone's row of cells, filled from the palette when selected or hovered. */
const tableRowLook: ThemeStyle<TableRowStyleProps> = ({
  theme,
  color,
  isHoverable,
  isSelected,
}) => {
  const palette = theme.palette[color ?? themeDefault(theme, 'color', 'primary')]
  // The light shade under the pointer, and under a finger on a phone, which has no hover.
  const hover: SharedStyleObject = isHoverable
    ? {
        ...onState('hovered', { backgroundColor: palette.light }),
        web: at(state('hovered'), { color: palette.contrastText }),
      }
    : {}
  return {
    ...(isSelected && { backgroundColor: palette.dark }),
    ...hover,
    web: {
      ...(isSelected && { color: palette.contrastText }),
      ...hover.web,
    },
    native: {
      flexDirection: 'row',
      alignItems: 'stretch',
      ...(isHoverable && at(state('pressed'), { backgroundColor: palette.light })),
    },
  }
}

/** The styles of a row, in order: the states it reads, then its look. */
export const tableRowStyles = [namesStates('hovered', 'pressed'), tableRowLook] as const

/** What the styles of a sort label read. */
export interface TableSortLabelStyleProps {
  isActive?: boolean
  shouldHideSortIcon?: boolean
}

/**
 * A sort label: a lean button, its label and its arrow in a row. On the web it inherits the cell's
 * type and colour, and the pointer or the keyboard's focus reveals a hidden arrow, dimmed; a phone's
 * label reads its text from the cell's scope, and dims while pressed.
 */
const tableSortLabelLook: ThemeStyle<TableSortLabelStyleProps> = ({
  theme,
  isActive,
  shouldHideSortIcon,
}) => ({
  flexDirection: 'row',
  alignItems: 'center',
  gap: theme.space[0.5],
  paddingTop: 0,
  paddingBottom: 0,
  paddingLeft: 0,
  paddingRight: 0,
  borderWidth: 0,
  backgroundColor: 'transparent',
  cursor: 'pointer',
  web: {
    display: 'inline-flex',
    borderStyle: 'none',
    color: 'inherit',
    font: 'inherit',
    ...(!isActive &&
      shouldHideSortIcon && {
        '&:hover .sort-icon, &:focus-visible .sort-icon': {
          opacity: TABLE_SORT_ICON_REVEALED_OPACITY,
        },
      }),
  },
  native: at(state('pressed'), { opacity: 0.75 }),
})

/** The keyboard's focus ring of a sort label. */
const tableSortLabelFocus: ThemeStyle = ({ theme }) => focusRing(theme.palette.primary.main, 2)

/** The styles of a sort label, in order. */
export const tableSortLabelStyles = [
  namesStates('pressed', 'focused'),
  tableSortLabelLook,
  tableSortLabelFocus,
] as const

/** What the styles of a sort label's arrow read. */
export interface TableSortIconStyleProps extends TableSortLabelStyleProps {
  isDescending?: boolean
}

/**
 * The arrow: turned over for a descending sort, faded by its state, both eased over 200 ms - by the web's
 * CSS, and by a phone's motion driver, which its binding skips for a user who asked for less motion. Its
 * motion is named in an object style first (`namesMotion`), so a phone draws it as an animated view from
 * its first render.
 */
export const tableSortIconStyles: ThemeStyle<TableSortIconStyleProps> = (props) => ({
  opacity: tableSortIconOpacity(props),
  transform: props.isDescending ? 'rotate(180deg)' : 'rotate(0deg)',
  ...transitions([
    transition({ property: 'transform', duration: 200, easing: 'ease' }),
    transition({ property: 'opacity', duration: 200, easing: 'ease' }),
  ]),
})

/** The toolbar of the pagination cell: its parts in a row at the end, wrapping. */
export const tablePaginationToolbarStyles: ThemeStyle = ({ theme }) => ({
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'flex-end',
  flexWrap: 'wrap',
  gap: theme.space[2],
  native: { flexGrow: 1 },
})

/** The cluster of nav buttons. */
export const tablePaginationActionsStyles: ThemeStyle = ({ theme }) => ({
  flexDirection: 'row',
  alignItems: 'center',
  gap: theme.space[0.5],
  flexShrink: 0,
  web: { display: 'inline-flex' },
})
