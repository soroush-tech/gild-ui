import { describe, expect, it } from 'vitest'
import type { FormControlContextValue } from '../props/FormControl'
import { darkTheme, type StyleTheme } from '../theme/themes'
import { formLabelStyles, resolveFormLabel } from './FormLabel'

const control: FormControlContextValue = {
  id: 'email',
  helperId: 'email-helper',
  labelId: 'email-label',
  registeredLabelId: null,
  setLabelId: () => {},
  hasHelperText: false,
  setHasHelperText: () => {},
  required: true,
  textColor: 'secondary',
}

describe('FormLabel', () => {
  it('sits on its own line above its control', () => {
    expect(formLabelStyles({ theme: darkTheme as unknown as StyleTheme })).toEqual({
      display: 'block',
      marginBottom: darkTheme.space[0.5],
    })
  })

  it('takes nothing alone', () => {
    expect(resolveFormLabel({}, null, undefined)).toEqual({
      isRequired: false,
      htmlFor: undefined,
      id: undefined,
      color: undefined,
    })
  })

  it('takes the form, then the field, then its own props', () => {
    expect(resolveFormLabel({}, undefined, { textColor: 'primary' })).toMatchObject({
      color: 'primary',
    })
    expect(resolveFormLabel({}, control, { textColor: 'primary' })).toEqual({
      isRequired: true,
      htmlFor: 'email',
      id: 'email-label',
      color: 'secondary',
    })
    expect(
      resolveFormLabel({ required: false, htmlFor: 'other', id: 'own', color: 'error' }, control, {
        textColor: 'primary',
      })
    ).toEqual({ isRequired: false, htmlFor: 'other', id: 'own', color: 'error' })
  })
})
