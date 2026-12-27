import type { StyleTheme } from '@gild-ui/shared/theme/themes'
import { mergeOverrides } from '../platform/overrides'
import { styled } from '@gild-ui/react-core/style/styled'
import type { MenuDividerProps } from '@gild-ui/react-core/Menu/MenuDivider/MenuDivider.types'

const MenuDividerRoot = styled('div', { name: 'MenuDivider', label: 'MenuDivider' })(
  ({ theme }: { theme: StyleTheme }) => ({
    height: 0,
    marginTop: theme.space[0.5],
    marginBottom: theme.space[0.5],
    borderTopWidth: theme.borderWidths.thin,
    borderTopColor: theme.border.light,
  })
)

/** @description A `role="separator"` line between groups of rows in a `MenuList`. */
export function MenuDivider({ className, style, ...rest }: Readonly<MenuDividerProps>) {
  return <MenuDividerRoot {...mergeOverrides({ style, className })} {...rest} role="separator" />
}
