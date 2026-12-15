import type { FormLabelOwnProps } from '@gild-ui/shared/props/FormLabel'
import type { TypographyProps } from '../Typography/Typography.types'
import type { Slot } from '../props'

export type {
  FormLabelOwnerState,
  FormLabelSlot,
  FormLabelThemeConfig,
} from '@gild-ui/shared/props/FormLabel'

/**
 * The props of `FormLabel`: Typography's and its own. `htmlFor` is the web's name of the label's `for`,
 * which it takes too.
 */
export type FormLabelProps = Omit<TypographyProps, keyof FormLabelOwnProps> & FormLabelOwnProps

/** The slots of the `FormLabel` component: the label. */
export interface FormLabelSlots {
  default?: Slot
}
