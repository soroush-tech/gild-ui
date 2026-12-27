import { useContext, type ComponentType } from 'react'
import { border, space, system } from '@soroush.tech/styled-system'
import { mergeOverrides } from '../platform/overrides'
import { styled } from '@gild-ui/react-core/style/styled'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import { TableSectionContext } from '@gild-ui/react-core/Table/TableSectionContext'
import { tableSectionShouldForwardProp } from '@gild-ui/shared/styles/Table'
import type { TableSection } from '@gild-ui/shared/props/Table'
import type { TableHeadProps } from '@gild-ui/react-core/Table/TableHead/TableHead.types'
import type { TableBodyProps } from '@gild-ui/react-core/Table/TableBody/TableBody.types'
import type { TableFooterProps } from '@gild-ui/react-core/Table/TableFooter/TableFooter.types'
import { TableToneContext } from './TableLook'

// The phone's sections, over the same props as the web's: a view that is a group of rows to the screen
// reader, whose cells are header, body or footer cells (`TableSectionContext`). A section's `color` is
// the color of its cells' text, which a phone's text does not inherit: it is handed down.

// `color` is a text's on a phone: the view takes its background and its borders.
const sectionSystemProps = [
  space,
  border,
  system({
    bg: { property: 'backgroundColor', scale: 'background' },
    borderColor: { property: 'borderColor', scale: 'border' },
  }),
]

const sectionRoot = (tag: 'thead' | 'tbody' | 'tfoot', name: string) =>
  styled(tag, {
    name,
    label: name,
    shouldForwardProp: tableSectionShouldForwardProp,
    systemProps: sectionSystemProps,
  })() as ComponentType<Record<string, unknown>>

const roots = {
  head: sectionRoot('thead', 'TableHead'),
  body: sectionRoot('tbody', 'TableBody'),
  footer: sectionRoot('tfoot', 'TableFooter'),
}

type SectionProps = TableHeadProps | TableBodyProps | TableFooterProps

function Section({
  section,
  color,
  // A phone has one kind of view.
  as: _as,
  children,
  style,
  className,
  ...rest
}: Readonly<SectionProps & { section: TableSection }>) {
  const theme = useTheme()
  const parentTone = useContext(TableToneContext)
  const Root = roots[section]
  return (
    <TableSectionContext.Provider value={section}>
      <TableToneContext.Provider value={color === undefined ? parentTone : theme.text[color]}>
        <Root role="rowgroup" {...rest} {...mergeOverrides({ style, className })}>
          {children}
        </Root>
      </TableToneContext.Provider>
    </TableSectionContext.Provider>
  )
}

/** The head of a `Table`: its cells are column headers. */
export function TableHead(props: Readonly<TableHeadProps>) {
  return <Section section="head" {...props} />
}

/** The body of a `Table`: its rows of data. */
export function TableBody(props: Readonly<TableBodyProps>) {
  return <Section section="body" {...props} />
}

/** The footer of a `Table`: its totals and its pagination. */
export function TableFooter(props: Readonly<TableFooterProps>) {
  return <Section section="footer" {...props} />
}
