import type { FormControlOwnProps } from '@gild-ui/shared/props/FormControl'
import type { ViewProps } from '../View/View.types'
import type { Slot } from '../props'

export type {
  FormControlOwnerState,
  FormControlSlot,
  FormControlThemeConfig,
} from '@gild-ui/shared/props/FormControl'

/**
 * The props of `FormControl`: its own props - the state it gives its field - and View's, but `color`,
 * which is the field's accent.
 */
export type FormControlProps = FormControlOwnProps &
  Omit<ViewProps, 'color' | keyof FormControlOwnProps>

/** The slots of the `FormControl` component: the label, the control and the helper text. */
export interface FormControlSlots {
  default?: Slot
}
