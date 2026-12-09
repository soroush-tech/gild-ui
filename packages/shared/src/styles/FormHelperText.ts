import type { FormContextValue } from '../props/Form'
import type { FormControlContextValue } from '../props/FormControl'
import type { StyleTheme, Theme } from '../theme/themes'

/** Room above it, as a FormLabel has under it, so the text does not touch its control. */
export const formHelperTextStyles = ({ theme }: { theme: StyleTheme }) => ({
  marginTop: theme.space[0.5],
})

/** A helper text's own props and the field around it, resolved: what it renders. */
export interface ResolvedFormHelperText {
  /** Whether it tells of an error: in the error color, announced. */
  isError: boolean
  /** The id the control's `aria-describedby` points at. */
  id?: string
  /** `alert` for an error, else its own. */
  role?: string
  /** Its text color: the error color, else its own, then the field's and the form's `textColor`, then secondary. */
  color: keyof Theme['text']
}

/**
 * What a helper text renders, from its own props and the FormControl and Form around it: an explicit
 * prop wins, then the field, then the form; an error always has the error color.
 */
export const resolveFormHelperText = (
  own: { error?: boolean; id?: string; role?: string; color?: keyof Theme['text'] },
  control: FormControlContextValue | null | undefined,
  form: FormContextValue | null | undefined
): ResolvedFormHelperText => {
  const isError = own.error ?? control?.error ?? false
  return {
    isError,
    id: own.id ?? control?.helperId,
    role: isError ? 'alert' : own.role,
    color: isError ? 'error' : (own.color ?? control?.textColor ?? form?.textColor ?? 'secondary'),
  }
}
