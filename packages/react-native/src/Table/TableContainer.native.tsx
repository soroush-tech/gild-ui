import { useState, type ComponentType } from 'react'
import { ScrollView, type LayoutChangeEvent } from 'react-native'
import { mergeOverrides } from '../platform/overrides'
import { styled } from '@gild-ui/react-core/style/styled'
import { viewShouldForwardProp, viewSystemProps } from '@gild-ui/shared/styles/View'
import type { TableContainerProps } from '@gild-ui/react-core/Table/TableContainer/TableContainer.types'
import { TableContainerWidthContext } from './TableLook'

// The phone's TableContainer, over the same props as the web's: a horizontal scroll view, so a table
// wider than the screen scrolls across. The table in it is at least as wide as the container (it reads
// the container's width), and a table given a wider `minWidth` scrolls.

const TableContainerRoot = styled(ScrollView, {
  name: 'TableContainer',
  label: 'TableContainer',
  shouldForwardProp: viewShouldForwardProp,
  systemProps: viewSystemProps,
})({ flexGrow: 0 }) as ComponentType<Record<string, unknown>>

/** Scroll wrapper for `Table`: a wide table scrolls across inside it. */
export function TableContainer({
  // A phone has one kind of scroll view.
  as: _as,
  children,
  style,
  className,
  ...rest
}: Readonly<TableContainerProps>) {
  const [width, setWidth] = useState<number>()
  return (
    <TableContainerWidthContext.Provider value={width}>
      <TableContainerRoot
        horizontal
        showsHorizontalScrollIndicator
        onLayout={(event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width)}
        {...rest}
        {...mergeOverrides({ style, className })}
      >
        {children}
      </TableContainerRoot>
    </TableContainerWidthContext.Provider>
  )
}
