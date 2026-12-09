import type { HTMLAttributes } from 'vue'
import type { ButtonGroupOwnProps } from '@gild-ui/shared/props/ButtonGroup'
import type { StyleOverride } from '../overrides'
import type { Slot, Tag } from '../props'

export type {
  ButtonGroupOrientation,
  ButtonGroupOwnerState,
  ButtonGroupRadius,
  ButtonGroupSlot,
  ButtonGroupThemeConfig,
} from '@gild-ui/shared/props/ButtonGroup'

/** The props of `ButtonGroup`: its own props, and the attributes and listeners of the element in Vue's form. */
export type ButtonGroupProps = ButtonGroupOwnProps &
  Omit<HTMLAttributes, keyof ButtonGroupOwnProps | 'style'> & {
    /** The element it renders as: a tag name or a Vue component. Default: `'div'`. */
    as?: Tag
    /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. */
    style?: StyleOverride
  }

/** The slots of the `ButtonGroup` component: its buttons. */
export interface ButtonGroupSlots {
  default?: Slot
}
