import type { FormHTMLAttributes } from 'vue'
import type { FormOwnProps } from '@gild-ui/shared/props/Form'
import type { StyleOverride } from '../overrides'
import type { Slot } from '../props'

export type { FormOwnerState, FormSlot, FormThemeConfig } from '@gild-ui/shared/props/Form'

/**
 * The props of `Form`: its own props, and the attributes and listeners of the `form` element in Vue's
 * form (`@submit`, `novalidate`, `id`, ...).
 */
export type FormProps = FormOwnProps &
  Omit<FormHTMLAttributes, keyof FormOwnProps | 'style'> & {
    /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. */
    style?: StyleOverride
    /** Skips native browser validation so field-level validation owns the UX: the web's name of `novalidate`. */
    noValidate?: boolean
    'data-testid'?: string
  }

/** The slots of the `Form` component: its fields. */
export interface FormSlots {
  default?: Slot
}
