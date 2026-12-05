'use client'

import { styled } from '../../style/styled'
import type { StyleOverride } from '#overrides'
import { get } from '@soroush.tech/styled-system'

export interface MenuDividerProps {
  className?: string
  /** Overrides the CSS of the divider: an entry of `StyleSheet.create`, or a list of them. */
  style?: StyleOverride
  'data-testid'?: string
}

const MenuDividerRoot = styled('li', { name: 'MenuDivider', label: 'MenuDivider' })(
  ({ theme }) => ({
    listStyle: 'none',
    height: 0,
    marginTop: theme.space[0.5],
    marginBottom: theme.space[0.5],
    borderTopWidth: theme.borderWidths.thin,
    borderTopStyle: 'solid' as const,
    borderTopColor: get(theme, 'border.light'),
  })
)

/**
 * @description A `role="separator"` line between groups of rows in a `MenuList`. The
 * arrow keys pass over it.
 */
export function MenuDivider({ className, style, ...rest }: Readonly<MenuDividerProps>) {
  return <MenuDividerRoot style={style} className={className} {...rest} role="separator" />
}
