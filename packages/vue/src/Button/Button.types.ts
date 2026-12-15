import type { ButtonHTMLAttributes } from 'vue'
import type { ButtonOwnProps, ButtonSlot } from '@gild-ui/shared/props/Button'
import type { SlotProps, StyleOverride } from '../overrides'
import type { Slot } from '../props'

export type {
  ButtonColor,
  ButtonLoadingPosition,
  ButtonOwnerState,
  ButtonShape,
  ButtonSize,
  ButtonSlot,
  ButtonThemeConfig,
  ButtonVariant,
  GapToken,
} from '@gild-ui/shared/props/Button'

/**
 * The props of `Button`: its own props, and the attributes and listeners of the element in Vue's form.
 * The icons and the loading indicator are slots.
 */
export type ButtonProps = ButtonOwnProps &
  Omit<ButtonHTMLAttributes, keyof ButtonOwnProps | 'style'> & {
    /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
    style?: StyleOverride
    /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
    slotProps?: SlotProps<ButtonSlot>
  }

/** The slots of the `Button` component: the label, the icons and the loading indicator. */
export interface ButtonSlots {
  default?: Slot
  startIcon?: Slot
  endIcon?: Slot
  loadingIndicator?: Slot
}
