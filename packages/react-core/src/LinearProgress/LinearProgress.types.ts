import type { HTMLAttributes } from 'react'
import type { SlotProps, StyleOverride } from '#overrides'
import type {
  LinearProgressOwnProps,
  LinearProgressSlot,
} from '@gild-ui/shared/props/LinearProgress'

export type {
  LinearProgressColor,
  LinearProgressEasing,
  LinearProgressOwnerState,
  LinearProgressSlot,
  LinearProgressThemeConfig,
  LinearProgressVariant,
} from '@gild-ui/shared/props/LinearProgress'

export interface LinearProgressProps
  extends
    Omit<HTMLAttributes<HTMLSpanElement>, keyof LinearProgressOwnProps | 'style'>,
    LinearProgressOwnProps {
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<LinearProgressSlot>
}
