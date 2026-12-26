'use client'

import { styled } from '@gild-ui/react-core/style/styled'
import { menuDividerStyles } from '@gild-ui/shared/styles/MenuDivider'
import type { MenuDividerProps } from '@gild-ui/react-core/Menu/MenuDivider/MenuDivider.types'

export type { MenuDividerProps } from '@gild-ui/react-core/Menu/MenuDivider/MenuDivider.types'

const MenuDividerRoot = styled('li', { name: 'MenuDivider', label: 'MenuDivider' })(
  menuDividerStyles
)

/**
 * @description A `role="separator"` line between groups of rows in a `MenuList`. The
 * arrow keys pass over it.
 */
export function MenuDivider({ className, style, ...rest }: Readonly<MenuDividerProps>) {
  return <MenuDividerRoot style={style} className={className} {...rest} role="separator" />
}
