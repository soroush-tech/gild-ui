import type { CollapseOwnProps, CollapseSlot } from '@gild-ui/shared/props/Collapse'
import type { SlotProps, StyleOverride } from '../overrides'
import type { Slot } from '../props'
import type { TransitionEmits } from '../useTransition'

export type {
  CollapseOrientation,
  CollapseOwnerState,
  CollapseSlot,
  CollapseThemeConfig,
} from '@gild-ui/shared/props/Collapse'

/**
 * The props of `Collapse`: its own props, `style` and `slotProps`. What opens and closes is the
 * default slot; `class`, `data-*` and `aria-*` attributes go on the root.
 */
export type CollapseProps = CollapseOwnProps & {
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<CollapseSlot>
  'data-testid'?: string
}

/** The slots of the `Collapse` component: what opens and closes. */
export interface CollapseSlots {
  default?: Slot
}

/** What a `Collapse` emits: `enter`, `entering`, `entered`, `exit`, `exiting` and `exited`, each with its root. */
export type CollapseEmits = TransitionEmits
