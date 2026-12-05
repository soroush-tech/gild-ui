'use client'

import { type ElementType, type HTMLAttributes } from 'react'
import { TableSectionContext } from '../TableSectionContext'
import type { SpaceProps, BorderProps } from '@soroush.tech/styled-system'
import { styled } from '../../style/styled'
import type { StyleOverride } from '#overrides'
import { type Theme } from '../../theme/themes'
import { createShouldForwardProp, props } from '@soroush.tech/styled-system/should-forward-prop'
import { space, border, system } from '@soroush.tech/styled-system'

/** Valid values for the color prop - derived from theme.text keys. */
export type TableBodyColorToken = keyof Theme['text']

/** Valid values for the bg prop - derived from theme.background keys. */
export type TableBodyBackgroundToken = keyof Theme['background']

/** Valid values for the borderColor prop - derived from theme.border keys. */
export type TableBodyBorderColorToken = keyof Theme['border']

export interface TableBodyProps
  extends
    Omit<HTMLAttributes<HTMLTableSectionElement>, 'color' | 'style'>,
    SpaceProps,
    Omit<BorderProps, 'borderColor' | 'borderRadius'> {
  /** Resolves against theme.text */
  color?: TableBodyColorToken
  /** Resolves against theme.background */
  bg?: TableBodyBackgroundToken
  /** Resolves against theme.border - light · primary · dark */
  borderColor?: TableBodyBorderColorToken
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. */
  style?: StyleOverride
  as?: ElementType
}

const shouldForwardProp = createShouldForwardProp([...props])

const colorSystem = system({
  color: { property: 'color', scale: 'text' },
  bg: { property: 'backgroundColor', scale: 'background' },
  borderColor: { property: 'borderColor', scale: 'border' },
})

const TableBodyBase = styled('tbody', {
  name: 'TableBody',
  label: 'TableBody',
  shouldForwardProp,
  systemProps: [space, border, colorSystem],
})<TableBodyProps>()

export function TableBody({ as, children, style, className, ...rest }: Readonly<TableBodyProps>) {
  return (
    <TableSectionContext.Provider value="body">
      <TableBodyBase as={as} style={style} className={className} {...rest}>
        {children}
      </TableBodyBase>
    </TableSectionContext.Provider>
  )
}
