import { border, space, system } from '@soroush.tech/styled-system'
import { themeDefault } from '@gild-ui/core/theme'
import { createShouldForwardProp, props } from './shouldForwardProp'
import type { TableRowColor } from '../props/TableRow'
import type { StyleTheme, Theme } from '../theme/themes'

/** The row's states stay off the element. */
export const tableRowShouldForwardProp = createShouldForwardProp([
  ...props,
  'isHoverable',
  'isSelected',
])

const tableRowColorSystem = system({
  bg: { property: 'backgroundColor', scale: 'background' },
  borderColor: { property: 'borderColor', scale: 'border' },
})

/** The style props of the row, after the theme's overrides. */
export const tableRowSystemProps = [space, border, tableRowColorSystem]

/** What the styles of a row read. */
export interface TableRowStyleProps {
  theme: StyleTheme
  color?: TableRowColor
  isHoverable?: boolean
  isSelected?: boolean
}

/** The palette color of the row: its own, else `theme.defaults.color`, else `primary`. */
export const tableRowPalette = ({
  theme,
  color,
}: Pick<TableRowStyleProps, 'color'> & { theme: Pick<Theme, 'palette' | 'defaults'> }) =>
  theme.palette[color ?? themeDefault(theme, 'color', 'primary')]

/** The fill of a hovered row: the light shade with its contrast text. */
export const tableRowHoverFill = (props: Pick<TableRowStyleProps, 'theme' | 'color'>) => {
  const c = tableRowPalette(props)
  return { backgroundColor: c.light, color: c.contrastText }
}

/** The fill of a selected row: the dark shade with its contrast text. */
export const tableRowSelectedFill = (props: Pick<TableRowStyleProps, 'theme' | 'color'>) => {
  const c = tableRowPalette(props)
  return { backgroundColor: c.dark, color: c.contrastText }
}

/** A selected row is filled from the palette, as a Button is. */
export const tableRowSelectedStyles = (props: TableRowStyleProps) =>
  props.isSelected ? tableRowSelectedFill(props) : {}

/** A hoverable row takes the light shade under the pointer. */
export const tableRowHoverStyles = (props: TableRowStyleProps) =>
  props.isHoverable ? { '&:hover': tableRowHoverFill(props) } : {}

/** The styles of a row, in order. */
export const tableRowStyles = [tableRowSelectedStyles, tableRowHoverStyles] as const
