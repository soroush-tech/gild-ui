import type { ComputedRef, InjectionKey } from 'vue'
import type { FormContextValue } from '@gild-ui/shared/props/Form'

export type { FormContextValue } from '@gild-ui/shared/props/Form'

/**
 * Form-wide defaults, lowest priority in the override chain (overridden by FormControl, then explicit
 * props): the Vue form of the web's context, a computed value that `Form` provides under this key.
 */
export const FormContext: InjectionKey<ComputedRef<FormContextValue>> = Symbol('Form')
