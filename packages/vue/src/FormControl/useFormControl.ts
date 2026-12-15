import { computed, inject, toValue, type ComputedRef, type MaybeRefOrGetter } from 'vue'
import { useTheme } from '@umber-style/vue'
import { themeDefault } from '@gild-ui/core/theme'
import { resolveFormControl } from '@gild-ui/shared/styles/FormControl'
import type { FormControlOverrides, ResolvedFormControl } from '@gild-ui/shared/props/FormControl'
import { FormContext } from '../Form/FormContext'
import { FormControlContext } from './FormControlContext'

export type { FormControlOverrides, ResolvedFormControl } from '@gild-ui/shared/props/FormControl'

/**
 * Merges a control's explicit props with the `FormControl` and `Form` around it, reactive: call it in
 * `setup`, with the props (a getter, a ref or an object). Priority: explicit prop -> FormControl ->
 * Form -> default. `error` and `required` are field-only and never read from Form.
 */
export function useFormControl(
  overrides: MaybeRefOrGetter<FormControlOverrides> = {}
): ComputedRef<ResolvedFormControl> {
  const form = inject(FormContext, undefined)
  const control = inject(FormControlContext, undefined)
  const theme = useTheme()
  return computed(() =>
    resolveFormControl(
      toValue(overrides),
      control?.value,
      form?.value,
      themeDefault(theme.value, 'size', 'md')
    )
  )
}
