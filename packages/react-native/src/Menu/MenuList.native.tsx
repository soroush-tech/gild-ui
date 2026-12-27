import { useContext, useMemo } from 'react'
import { layout, space } from '@soroush.tech/styled-system'
import { menuListShouldForwardProp } from '@gild-ui/shared/styles/MenuList'
import type { StyleTheme } from '@gild-ui/shared/theme/themes'
import { mergeOverrides } from '../platform/overrides'
import { styled } from '@gild-ui/react-core/style/styled'
import { useDefaultProps } from '@gild-ui/react-core/theme/hooks/useDefaultProps'
import { MenuActivationContext } from '@gild-ui/react-core/Menu/MenuActivationContext'
import {
  MenuListContext,
  useMenuListContext,
  type MenuListContextValue,
} from '@gild-ui/react-core/Menu/MenuListContext'
import type { MenuListProps } from '@gild-ui/react-core/Menu/MenuList/MenuList.types'

// The phone's MenuList, over the same props as the web's: a column of rows, `role="menu"`, that gives
// its rows their look and tells its menu of a choice. A phone has no keys to walk the rows with: a
// finger presses the one it wants, so `shouldWrap`, `shouldAutoFocus` and `onKeyDown` are accepted and
// not used.

// `size` names the rows' density here, not layout's width-and-height shorthand.
const layoutWithoutSize = (styleProps: Record<string, unknown> & { theme?: StyleTheme }) =>
  layout({ ...styleProps, size: undefined })

const MenuListRoot = styled('div', {
  name: 'MenuList',
  label: 'MenuList',
  shouldForwardProp: menuListShouldForwardProp,
  systemProps: [space, layoutWithoutSize],
})(({ theme }: { theme: StyleTheme }) => ({
  paddingTop: theme.space[0.5],
  paddingBottom: theme.space[0.5],
}))

/**
 * @description A `role="menu"` column of rows that gives them its look and tells its menu - or the
 * list it sits in - which was chosen. Renders in place - `Menu` floats one under a trigger.
 */
export function MenuList({
  children,
  onSelect,
  color,
  textColor,
  size,
  dense,
  style,
  className,
  // What keys do: accepted and not used on a phone.
  shouldWrap: _shouldWrap,
  shouldAutoFocus: _shouldAutoFocus,
  onKeyDown: _onKeyDown,
  ...rest
}: Readonly<MenuListProps>) {
  const onMenuActivate = useContext(MenuActivationContext)
  // A submenu's list sits inside its parent's: a choice there is the parent's choice too, and its
  // rows take the parent's look unless it sets its own.
  const parent = useMenuListContext()
  const dp = useDefaultProps('MenuList')
  const rowColor = color ?? parent?.color ?? dp.color
  const rowTextColor = textColor ?? parent?.textColor ?? dp.textColor
  const rowSize = size ?? parent?.size ?? dp.size
  const rowDense = dense ?? parent?.dense ?? dp.dense
  const context = useMemo<MenuListContextValue>(
    () => ({
      onActivate: (value, event) => {
        if (value !== undefined) onSelect?.(value)
        if (parent) parent.onActivate(value, event)
        else onMenuActivate?.(value, event)
      },
      color: rowColor,
      textColor: rowTextColor,
      size: rowSize,
      dense: rowDense,
    }),
    [onSelect, onMenuActivate, parent, rowColor, rowTextColor, rowSize, rowDense]
  )
  return (
    <MenuListContext.Provider value={context}>
      <MenuListRoot {...mergeOverrides({ style, className })} {...rest} role="menu">
        {children}
      </MenuListRoot>
    </MenuListContext.Provider>
  )
}
