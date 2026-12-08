import type { ReactNode } from 'react'
import type { SlotProps, StyleOverride } from '#overrides'
import type { CollapseOwnProps, CollapseSlot } from '@gild-ui/shared/props/Collapse'
import type { TransitionCallbacks } from '@gild-ui/shared/props/Transition'

export type {
  CollapseOrientation,
  CollapseOwnerState,
  CollapseSlot,
  CollapseThemeConfig,
} from '@gild-ui/shared/props/Collapse'

export interface CollapseProps extends CollapseOwnProps, TransitionCallbacks {
  /** What opens and closes. */
  children?: ReactNode
  className?: string
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<CollapseSlot>
  'data-testid'?: string
}
