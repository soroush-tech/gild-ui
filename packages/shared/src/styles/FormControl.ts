import type { FormContextValue } from '../props/Form'
import type {
  FormControlContextValue,
  FormControlOverrides,
  ResolvedFormControl,
} from '../props/FormControl'
import type { Theme } from '../theme/themes'

/**
 * The layout of a FormControl's root, as the style props of its Flex: the label, the control and the
 * helper text in a column, each control keeping its own width unless the field fills its row, so they
 * all sit under their label alike.
 */
export const formControlLayout = (fullWidth: boolean | undefined) => ({
  width: fullWidth ? '100%' : undefined,
  flexDirection: 'column' as const,
  alignItems: fullWidth ? ('stretch' as const) : ('flex-start' as const),
})

/** The ids of a field, from its own: the helper text's and the label's. */
export const formControlIds = (id: string) => ({
  helperId: `${id}-helper`,
  labelId: `${id}-label`,
})

/**
 * Merges a control's explicit props with the FormControl and Form around it.
 * Priority: explicit prop -> FormControl -> Form -> default (`defaultSize` for the size).
 * `error` and `required` are field-only and never read from Form.
 */
export function resolveFormControl(
  overrides: FormControlOverrides,
  control: FormControlContextValue | null | undefined,
  form: FormContextValue | null | undefined,
  defaultSize: keyof Theme['sizes']
): ResolvedFormControl {
  return {
    id: overrides.id ?? control?.id,
    error: overrides.error ?? control?.error ?? false,
    disabled: overrides.disabled ?? control?.disabled ?? form?.disabled ?? false,
    required: overrides.required ?? control?.required ?? false,
    size: overrides.size ?? control?.size ?? form?.size ?? defaultSize,
    fullWidth: overrides.fullWidth ?? control?.fullWidth ?? form?.fullWidth ?? false,
    color: overrides.color ?? control?.color ?? form?.color,
    textColor: overrides.textColor ?? control?.textColor ?? form?.textColor,
    'aria-describedby': control?.hasHelperText ? control.helperId : undefined,
    labelId: control?.registeredLabelId ?? undefined,
  }
}
