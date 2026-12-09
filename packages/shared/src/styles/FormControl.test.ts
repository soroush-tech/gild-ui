import { describe, expect, it } from 'vitest'
import type { FormControlContextValue } from '../props/FormControl'
import { formControlIds, formControlLayout, resolveFormControl } from './FormControl'

const control = (overrides: Partial<FormControlContextValue> = {}): FormControlContextValue => ({
  id: 'field',
  helperId: 'field-helper',
  labelId: 'field-label',
  registeredLabelId: null,
  setLabelId: () => {},
  hasHelperText: false,
  setHasHelperText: () => {},
  ...overrides,
})

describe('the styles of FormControl', () => {
  it('lays its parts in a column, stretched when it fills its row', () => {
    expect(formControlLayout(undefined)).toEqual({
      width: undefined,
      flexDirection: 'column',
      alignItems: 'flex-start',
    })
    expect(formControlLayout(true)).toEqual({
      width: '100%',
      flexDirection: 'column',
      alignItems: 'stretch',
    })
  })

  it('names the helper text and the label after the field', () => {
    expect(formControlIds('email')).toEqual({ helperId: 'email-helper', labelId: 'email-label' })
  })
})

describe('resolveFormControl', () => {
  it('gives the defaults with nothing around the control', () => {
    expect(resolveFormControl({}, null, undefined, 'md')).toEqual({
      id: undefined,
      error: false,
      disabled: false,
      required: false,
      size: 'md',
      fullWidth: false,
      color: undefined,
      textColor: undefined,
      'aria-describedby': undefined,
      labelId: undefined,
    })
  })

  it('takes the form, then the control, then the explicit props', () => {
    const form = {
      size: 'sm',
      color: 'secondary',
      textColor: 'secondary',
      disabled: true,
      fullWidth: true,
    } as const
    expect(resolveFormControl({}, null, form, 'md')).toMatchObject(form)
    const field = control({ size: 'lg', color: 'primary', error: true, required: true })
    expect(resolveFormControl({}, field, form, 'md')).toMatchObject({
      id: 'field',
      size: 'lg',
      color: 'primary',
      error: true,
      required: true,
      disabled: true,
    })
    expect(
      resolveFormControl(
        { id: 'own', size: 'sm', error: false, disabled: false, fullWidth: false },
        field,
        form,
        'md'
      )
    ).toMatchObject({ id: 'own', size: 'sm', error: false, disabled: false, fullWidth: false })
  })

  it('points at the helper text and the label only while they are rendered', () => {
    expect(resolveFormControl({}, control(), {}, 'md')).toMatchObject({
      'aria-describedby': undefined,
      labelId: undefined,
    })
    expect(
      resolveFormControl(
        {},
        control({ hasHelperText: true, registeredLabelId: 'field-label' }),
        {},
        'md'
      )
    ).toMatchObject({ 'aria-describedby': 'field-helper', labelId: 'field-label' })
  })
})
