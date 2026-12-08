import type { HTMLAttributes } from 'vue'
import type {
  LinearProgressOwnProps,
  LinearProgressSlot,
} from '@gild-ui/shared/props/LinearProgress'
import type { SlotProps, StyleOverride } from '../overrides'

export type {
  LinearProgressColor,
  LinearProgressEasing,
  LinearProgressOwnerState,
  LinearProgressSlot,
  LinearProgressThemeConfig,
  LinearProgressVariant,
} from '@gild-ui/shared/props/LinearProgress'

/** The props of `LinearProgress`: its own props, and the attributes and listeners of the root in Vue's form. */
export type LinearProgressProps = LinearProgressOwnProps &
  Omit<HTMLAttributes, keyof LinearProgressOwnProps | 'style'> & {
    /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
    style?: StyleOverride
    /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
    slotProps?: SlotProps<LinearProgressSlot>
  }

/** The slots of the `LinearProgress` component: none, the bars are drawn by the component. */
export type LinearProgressSlots = Record<never, never>
