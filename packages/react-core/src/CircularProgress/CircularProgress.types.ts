import type { HTMLAttributes } from 'react'
import type { SlotProps, StyleOverride } from '#overrides'
import type {
  CircularProgressOwnProps,
  CircularProgressSlot,
} from '@gild-ui/shared/props/CircularProgress'

export type {
  CircularProgressColor,
  CircularProgressEasing,
  CircularProgressOwnerState,
  CircularProgressSlot,
  CircularProgressThemeConfig,
  CircularProgressVariant,
} from '@gild-ui/shared/props/CircularProgress'

// HTMLAttributes<HTMLSpanElement> avoids the SVG height/display type conflicts
// that arise when LayoutProps is combined with SVGAttributes.
export interface CircularProgressProps
  extends
    Omit<HTMLAttributes<HTMLSpanElement>, keyof CircularProgressOwnProps | 'style'>,
    CircularProgressOwnProps {
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<CircularProgressSlot>
}
