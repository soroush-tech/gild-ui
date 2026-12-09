import type { ComputedRef, InjectionKey } from 'vue'
import type { ToggleButtonGroupContextValue } from '@gild-ui/shared/props/ToggleButtonGroup'

export type { ToggleButtonValue } from '@gild-ui/shared/props/ToggleButton'
export type { ToggleButtonGroupContextValue } from '@gild-ui/shared/props/ToggleButtonGroup'

/**
 * Selection state provided by `ToggleButtonGroup` and injected by `ToggleButton`: the Vue form of the
 * web's context, a computed value under this key. The look (color, size, disabled, fullWidth) travels
 * through `ButtonGroupContext`.
 */
export const ToggleButtonGroupContext: InjectionKey<ComputedRef<ToggleButtonGroupContextValue>> =
  Symbol('ToggleButtonGroup')
