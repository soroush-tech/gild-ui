import type { ComputedRef, InjectionKey } from 'vue'
import type { FormControlContextValue } from '@gild-ui/shared/props/FormControl'

export type { FormControlContextValue } from '@gild-ui/shared/props/FormControl'

/**
 * Per-field state, middle priority in the override chain (overrides Form, overridden by explicit
 * props): the Vue form of the web's context, a computed value that `FormControl` provides under this
 * key.
 */
export const FormControlContext: InjectionKey<ComputedRef<FormControlContextValue>> =
  Symbol('FormControl')
