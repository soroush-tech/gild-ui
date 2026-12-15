import type { HTMLAttributes } from 'vue'
import type { FocusTrapOwnProps } from '@gild-ui/shared/props/FocusTrap'
import type { StyleOverride } from '../overrides'
import type { Slot } from '../props'

export type {
  FocusTrapOwnerState,
  FocusTrapSlot,
  FocusTrapThemeConfig,
} from '@gild-ui/shared/props/FocusTrap'

/** The props of `FocusTrap`: its own props, and the attributes and listeners of its wrapper in Vue's form. */
export type FocusTrapProps = FocusTrapOwnProps &
  Omit<HTMLAttributes, 'style'> & {
    /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. */
    style?: StyleOverride
  }

/** The slots of the `FocusTrap` component: the content whose focusable descendants are trapped. */
export interface FocusTrapSlots {
  default?: Slot
}
