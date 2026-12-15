import type { ComputedRef, InjectionKey } from 'vue'
import type { ButtonGroupContextValue } from '@gild-ui/shared/props/ButtonGroup'

export type { ButtonGroupContextValue } from '@gild-ui/shared/props/ButtonGroup'

/**
 * Group-wide defaults provided by `ButtonGroup` and injected by `Button` (explicit props win): the
 * Vue form of the web's context, a computed value under this key.
 */
export const ButtonGroupContext: InjectionKey<ComputedRef<ButtonGroupContextValue>> =
  Symbol('ButtonGroup')
