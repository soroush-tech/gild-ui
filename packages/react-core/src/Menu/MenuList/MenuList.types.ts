import type { KeyboardEvent, ReactNode } from 'react'
import type { StyleOverride } from '#overrides'
import type { MenuItemValue, MenuListOwnProps } from '@gild-ui/shared/props/MenuList'

export type {
  MenuListOwnerState,
  MenuListSlot,
  MenuListThemeConfig,
} from '@gild-ui/shared/props/MenuList'

export interface MenuListProps extends MenuListOwnProps {
  /** `MenuItem` rows and `MenuDivider`s. */
  children?: ReactNode
  /** Fired with a row's `value` when a row that has one is chosen. */
  onSelect?: (value: MenuItemValue) => void
  onKeyDown?: (event: KeyboardEvent<HTMLElement>) => void
  id?: string
  className?: string
  /** Overrides the CSS of the list: an entry of `StyleSheet.create`, or a list of them. */
  style?: StyleOverride
  'aria-label'?: string
  'aria-labelledby'?: string
  'data-testid'?: string
}
