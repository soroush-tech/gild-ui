import { describe, expect, it } from 'vitest'
import type { FormControlContextValue } from '../props/FormControl'
import { darkTheme, type StyleTheme } from '../theme/themes'
import { formHelperTextStyles, resolveFormHelperText } from './FormHelperText'

const control = (error?: boolean): FormControlContextValue => ({
  id: 'email',
  helperId: 'email-helper',
  labelId: 'email-label',
  registeredLabelId: null,
  setLabelId: () => {},
  hasHelperText: false,
  setHasHelperText: () => {},
  error,
  textColor: 'primary',
})

describe('FormHelperText', () => {
  it('keeps room above it', () => {
    expect(formHelperTextStyles({ theme: darkTheme as unknown as StyleTheme })).toEqual({
      marginTop: darkTheme.space[0.5],
    })
  })

  it('is secondary text with nothing around it', () => {
    expect(resolveFormHelperText({ role: 'note' }, null, undefined)).toEqual({
      isError: false,
      id: undefined,
      role: 'note',
      color: 'secondary',
    })
  })

  it('takes the form, then the field, then its own props', () => {
    expect(resolveFormHelperText({}, undefined, { textColor: 'initial' }).color).toBe('initial')
    expect(resolveFormHelperText({}, control(), { textColor: 'initial' })).toEqual({
      isError: false,
      id: 'email-helper',
      role: undefined,
      color: 'primary',
    })
    expect(resolveFormHelperText({ id: 'own', color: 'success' }, control(), {})).toMatchObject({
      id: 'own',
      color: 'success',
    })
  })

  it('is an announced error in the error color, its own or the field', () => {
    const error = { isError: true, role: 'alert', color: 'error' }
    expect(
      resolveFormHelperText({ role: 'note', color: 'success' }, control(true), {})
    ).toMatchObject(error)
    expect(resolveFormHelperText({ error: true }, null, {})).toMatchObject(error)
    expect(resolveFormHelperText({ error: false }, control(true), {}).isError).toBe(false)
  })
})
