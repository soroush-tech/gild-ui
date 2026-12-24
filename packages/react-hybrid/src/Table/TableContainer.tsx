'use client'

import { useState } from 'react'
import { viewShouldForwardProp, viewSystemProps } from '@gild-ui/shared/styles/View'
import { BaseScrollView, type LayoutEvent } from '../base'
import { mergeOverrides } from '../style/overrides'
import { styled } from '../style/styled'
import { systemParsers } from '../style/systemProps'
import { tableContainerStyles } from './Table.styles'
import { TableContainerWidthContext } from './TableLook'
import type { TableContainerProps } from '@gild-ui/react-core/Table/TableContainer/TableContainer.types'

const TableContainerRoot = styled(BaseScrollView, {
  name: 'TableContainer',
  label: 'TableContainer',
  shouldForwardProp: viewShouldForwardProp,
  systemProps: systemParsers(viewSystemProps),
  // Its props are a view's, as the web's: a phone gives `onScroll` its scroll event.
})<Omit<TableContainerProps, 'style' | 'as'>>(tableContainerStyles)

/**
 * Scroll wrapper for `Table`: a wide table scrolls sideways inside it instead of breaking the layout. On
 * the web a `div` of `overflow-x: auto`, which a bounded height makes `Table`'s `hasStickyHeader` stick
 * in; on a phone a horizontal scroll view, the table in it at least as wide as it. Its props are
 * `@gild-ui/react`'s.
 */
export function TableContainer({
  // It is a scroll view on both platforms.
  as: _as,
  style,
  className,
  ...rest
}: Readonly<TableContainerProps>) {
  const [width, setWidth] = useState<number>()
  return (
    <TableContainerWidthContext.Provider value={width}>
      <TableContainerRoot
        horizontal
        onLayout={(event: LayoutEvent) => setWidth(event.nativeEvent.layout.width)}
        {...rest}
        {...mergeOverrides({ style, className })}
      />
    </TableContainerWidthContext.Provider>
  )
}
