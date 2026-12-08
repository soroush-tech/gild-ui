import type { HTMLAttributes } from 'vue'
import type {
  CircularProgressOwnProps,
  CircularProgressSlot,
} from '@gild-ui/shared/props/CircularProgress'
import type { SlotProps, StyleOverride } from '../overrides'

export type {
  CircularProgressColor,
  CircularProgressEasing,
  CircularProgressOwnerState,
  CircularProgressSlot,
  CircularProgressThemeConfig,
  CircularProgressVariant,
} from '@gild-ui/shared/props/CircularProgress'

/** The props of `CircularProgress`: its own props, and the attributes and listeners of the root in Vue's form. */
export type CircularProgressProps = CircularProgressOwnProps &
  Omit<HTMLAttributes, keyof CircularProgressOwnProps | 'style'> & {
    /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
    style?: StyleOverride
    /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
    slotProps?: SlotProps<CircularProgressSlot>
  }

/** The slots of the `CircularProgress` component: none, the ring is drawn by the component. */
export type CircularProgressSlots = Record<never, never>
