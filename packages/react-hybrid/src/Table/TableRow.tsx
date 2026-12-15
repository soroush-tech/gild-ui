'use client'

import { useContext, type ComponentType } from 'react'
import { themeDefault } from '@gild-ui/core/theme'
import { tableRowShouldForwardProp, tableRowSystemProps } from '@gild-ui/shared/styles/TableRow'
import { BaseView, select, TextScope } from '../base'
import { useTheme } from '../engine/styleEngine'
import { mergeOverrides } from '../style/overrides'
import { styled } from '../style/styled'
import { systemParsers } from '../style/systemProps'
import { tableRowStyles, type TableRowStyleProps } from './Table.styles'
import { TableContext } from './TableContext'
import type { TableRowProps } from '../../../react/src/Table/TableRow/TableRow.types'

const RowRoot = styled(BaseView, {
  name: 'TableRow',
  label: 'TableRow',
  shouldForwardProp: tableRowShouldForwardProp,
  systemProps: systemParsers(tableRowSystemProps),
})<TableRowStyleProps>(...tableRowStyles) as unknown as ComponentType<Record<string, unknown>>

/**
 * A row of a `Table`: a `tr` on the web, a row of cells on a phone. A selected row is filled from the
 * palette (the dark shade) and its cells' text takes the contrast colour; a hoverable one takes the
 * light shade under the pointer. A row given `onClick` is the platform's pressable on a phone, shaded
 * while pressed when hoverable. Its props are `@gild-ui/react`'s.
 */
export function TableRow({
  color,
  isSelected,
  as,
  style,
  className,
  ...rest
}: Readonly<TableRowProps>) {
  // Resolution: explicit prop, then the enclosing Table's broadcast, then the theme's default.
  const table = useContext(TableContext)
  const theme = useTheme()
  const resolvedColor = color ?? table.color
  const palette = theme.palette[resolvedColor ?? themeDefault(theme, 'color', 'primary')]
  return (
    <TextScope color={isSelected ? palette.contrastText : undefined}>
      <RowRoot
        // A phone's view with a press and no tag is its pressable.
        as={select({ web: as ?? 'tr', native: as })}
        role={select({ web: undefined, native: 'row' })}
        color={resolvedColor}
        isSelected={isSelected}
        {...rest}
        {...mergeOverrides({ style, className })}
      />
    </TextScope>
  )
}
