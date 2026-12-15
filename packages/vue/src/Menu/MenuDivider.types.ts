import type { StyleOverride } from '../overrides'

export type {
  MenuDividerOwnerState,
  MenuDividerSlot,
  MenuDividerThemeConfig,
} from '@gild-ui/shared/props/MenuDivider'

/** The props of `MenuDivider`: `style`; `class` and `data-*` attributes go on its element. */
export interface MenuDividerProps {
  /** Overrides the CSS of the divider: an entry of `StyleSheet.create`, or a list of them. */
  style?: StyleOverride
  'data-testid'?: string
}

/** The slots of the `MenuDivider` component: none. */
export type MenuDividerSlots = Record<never, never>
