import type { ElementType, HTMLAttributes } from 'react'
import type { StyleOverride } from '#overrides'
import type { ButtonGroupOwnProps } from '@gild-ui/shared/props/ButtonGroup'

export type {
  ButtonGroupOrientation,
  ButtonGroupOwnerState,
  ButtonGroupRadius,
  ButtonGroupSlot,
  ButtonGroupThemeConfig,
} from '@gild-ui/shared/props/ButtonGroup'

export interface ButtonGroupProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'color' | 'style'>, ButtonGroupOwnProps {
  as?: ElementType
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. */
  style?: StyleOverride
}
