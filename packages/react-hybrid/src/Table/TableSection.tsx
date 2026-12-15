'use client'

import type { ComponentType } from 'react'
import { border, space, system } from '@soroush.tech/styled-system'
import type { TableSection } from '@gild-ui/shared/props/Table'
import { tableSectionShouldForwardProp } from '@gild-ui/shared/styles/Table'
import { BaseView, select, TextScope } from '../base'
import { useTheme } from '../engine/styleEngine'
import { mergeOverrides } from '../style/overrides'
import { onWeb, systemParsers } from '../style/systemProps'
import { styled } from '../style/styled'
import { TableSectionContext } from './TableContext'
import type { TableBodyProps } from '../../../react/src/Table/TableBody/TableBody.types'
import type { TableFooterProps } from '../../../react/src/Table/TableFooter/TableFooter.types'
import type { TableHeadProps } from '../../../react/src/Table/TableHead/TableHead.types'

type Props = Record<string, unknown>

// A section's `color` is the colour of its cells' text: the web's cells inherit it, a phone's take it
// from the section's `TextScope`.
const sectionOptions = (name: string) => ({
  name,
  label: name,
  shouldForwardProp: tableSectionShouldForwardProp,
  systemProps: [
    ...systemParsers([
      space,
      border,
      system({
        bg: { property: 'backgroundColor', scale: 'background' },
        borderColor: { property: 'borderColor', scale: 'border' },
      }),
    ]),
    ...onWeb([system({ color: { property: 'color', scale: 'text' } })]),
  ],
})

const roots = {
  head: styled(BaseView, sectionOptions('TableHead'))(),
  body: styled(BaseView, sectionOptions('TableBody'))(),
  footer: styled(BaseView, sectionOptions('TableFooter'))(),
} as unknown as Record<TableSection, ComponentType<Props>>

const TAGS = { head: 'thead', body: 'tbody', footer: 'tfoot' } as const

type SectionProps = TableHeadProps | TableBodyProps | TableFooterProps

/** A section: its tag on the web, a group of rows to a phone's screen reader. */
function Section({
  section,
  as,
  color,
  style,
  className,
  ...rest
}: Readonly<SectionProps & { section: TableSection }>) {
  const theme = useTheme()
  const Root = roots[section]
  return (
    <TableSectionContext.Provider value={section}>
      <TextScope color={color === undefined ? undefined : theme.text[color]}>
        <Root
          as={as ?? TAGS[section]}
          role={select({ web: undefined, native: 'rowgroup' })}
          color={color}
          {...rest}
          {...mergeOverrides({ style, className })}
        />
      </TextScope>
    </TableSectionContext.Provider>
  )
}

/** The head of a `Table`: a `thead`, whose cells are column headers. Its props are `@gild-ui/react`'s. */
export function TableHead(props: Readonly<TableHeadProps>) {
  return <Section section="head" {...props} />
}

/** The body of a `Table`: a `tbody`, its rows of data. Its props are `@gild-ui/react`'s. */
export function TableBody(props: Readonly<TableBodyProps>) {
  return <Section section="body" {...props} />
}

/** The footer of a `Table`: a `tfoot`, its totals and its pagination. Its props are `@gild-ui/react`'s. */
export function TableFooter(props: Readonly<TableFooterProps>) {
  return <Section section="footer" {...props} />
}
