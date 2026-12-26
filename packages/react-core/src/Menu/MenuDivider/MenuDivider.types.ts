import type { StyleOverride } from '#overrides'

export type {
  MenuDividerOwnerState,
  MenuDividerSlot,
  MenuDividerThemeConfig,
} from '@gild-ui/shared/props/MenuDivider'

export interface MenuDividerProps {
  className?: string
  /** Overrides the CSS of the divider: an entry of `StyleSheet.create`, or a list of them. */
  style?: StyleOverride
  'data-testid'?: string
}
