import type { ReactNode } from 'react'
import type { StyleOverride } from '#overrides'

export type {
  AlertTitleOwnerState,
  AlertTitleSlot,
  AlertTitleThemeConfig,
} from '@gild-ui/shared/props/AlertTitle'

export interface AlertTitleProps {
  /** The title. */
  children?: ReactNode
  className?: string
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. */
  style?: StyleOverride
  'data-testid'?: string
}
