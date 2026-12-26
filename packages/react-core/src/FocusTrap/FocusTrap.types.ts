import type { ReactNode } from 'react'
import type { StyleOverride } from '#overrides'
import type { FocusTrapOwnProps } from '@gild-ui/shared/props/FocusTrap'

export type {
  FocusTrapOwnerState,
  FocusTrapSlot,
  FocusTrapThemeConfig,
} from '@gild-ui/shared/props/FocusTrap'

export interface FocusTrapProps extends FocusTrapOwnProps {
  /** The content whose focusable descendants are trapped. */
  children: ReactNode
  className?: string
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. */
  style?: StyleOverride
}
