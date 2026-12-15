import type { FormContextValue } from '../props/Form'
import type { FormControlContextValue } from '../props/FormControl'
import type { StyleTheme, Theme } from '../theme/themes'

/** On its own line, above its control - whether the control fills the width or not. */
export const formLabelStyles = ({ theme }: { theme: StyleTheme }) => ({
  display: 'block' as const,
  marginBottom: theme.space[0.5],
})

/** A label's own props and the field around it, resolved: what it renders. */
export interface ResolvedFormLabel {
  /** Whether it ends in the `*` of a required field. */
  isRequired: boolean
  /** The control it labels. */
  htmlFor?: string
  /** The id it renders - which it registers with its FormControl. */
  id?: string
  /** Its text color: its own, then the field's `textColor`, then the form's. */
  color?: keyof Theme['text']
}

/**
 * What a label renders, from its own props and the FormControl and Form around it: an explicit prop
 * wins, then the field, then the form.
 */
export const resolveFormLabel = (
  own: { required?: boolean; htmlFor?: string; id?: string; color?: keyof Theme['text'] },
  control: FormControlContextValue | null | undefined,
  form: FormContextValue | null | undefined
): ResolvedFormLabel => ({
  isRequired: own.required ?? control?.required ?? false,
  htmlFor: own.htmlFor ?? control?.id,
  id: own.id ?? control?.labelId,
  color: own.color ?? control?.textColor ?? form?.textColor,
})
