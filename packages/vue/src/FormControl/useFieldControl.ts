import { inject, type ComputedRef } from 'vue'
import type { FormControlOverrides, ResolvedFormControl } from '@gild-ui/shared/props/FormControl'
import { FormControlContext } from './FormControlContext'
import { useFormControl } from './useFormControl'

/** What a field's theme defaults give its `FormControl` state when its own props leave it out. */
type FieldDefaults = Pick<FormControlOverrides, 'size' | 'color' | 'textColor'>

/**
 * A text field's `FormControl` state, reactive: its own props, then its theme defaults (`size`,
 * `color`, `textColor`), then the `FormControl` and `Form` around it. Gives whether it sits in a
 * `FormControl` too. Call it in `setup`.
 */
export function useFieldControl(
  props: FormControlOverrides,
  defaults: () => FieldDefaults
): { isInField: boolean; field: ComputedRef<ResolvedFormControl> } {
  const isInField = inject(FormControlContext, undefined) !== undefined
  const field = useFormControl(() => {
    const { size, color, textColor } = defaults()
    return {
      id: props.id,
      error: props.error,
      disabled: props.disabled,
      required: props.required,
      size: props.size ?? size,
      fullWidth: props.fullWidth,
      color: props.color ?? color,
      textColor: props.textColor ?? textColor,
    }
  })
  return { isInField, field }
}
