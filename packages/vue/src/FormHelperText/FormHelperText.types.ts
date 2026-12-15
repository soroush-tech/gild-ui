import type { FormHelperTextOwnProps } from '@gild-ui/shared/props/FormHelperText'
import type { TypographyProps } from '../Typography/Typography.types'
import type { Slot } from '../props'

export type {
  FormHelperTextOwnerState,
  FormHelperTextSlot,
  FormHelperTextThemeConfig,
} from '@gild-ui/shared/props/FormHelperText'

/** The props of `FormHelperText`: Typography's and its own. */
export type FormHelperTextProps = Omit<TypographyProps, keyof FormHelperTextOwnProps> &
  FormHelperTextOwnProps

/** The slots of the `FormHelperText` component: the text. */
export interface FormHelperTextSlots {
  default?: Slot
}
