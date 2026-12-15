'use client'

import type { ComponentType } from 'react'
import { BaseView } from '../../base'
import { mergeOverrides } from '../../style/overrides'
import { styled } from '../../style/styled'
import { menuDividerStyles } from './MenuDivider.styles'
import type { MenuDividerProps } from '../../../../react/src/Menu/MenuDivider/MenuDivider.types'

const MenuDividerRoot = styled(BaseView, { name: 'MenuDivider', label: 'MenuDivider' })(
  menuDividerStyles
) as unknown as ComponentType<Record<string, unknown>>

/**
 * A `role="separator"` line between groups of rows in a `MenuList`. The arrow keys pass over it. Its
 * props are `@gild-ui/react`'s.
 */
export function MenuDivider({ className, style, ...rest }: Readonly<MenuDividerProps>) {
  return (
    <MenuDividerRoot as="li" {...mergeOverrides({ style, className })} {...rest} role="separator" />
  )
}
