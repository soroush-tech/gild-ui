import { nativeTextInputProps, phoneAutoComplete } from './textInput'

describe('hybrid/textInput', () => {
  it('is editable with nothing else when nothing is said', () => {
    expect(nativeTextInputProps({})).toEqual({ editable: true })
  })

  it('is not editable when disabled or read-only', () => {
    expect(nativeTextInputProps({ disabled: true }).editable).toBe(false)
    expect(nativeTextInputProps({ readOnly: true }).editable).toBe(false)
  })

  it('hides a password and shows the keyboard of a type', () => {
    expect(nativeTextInputProps({ type: 'password' })).toEqual({
      editable: true,
      secureTextEntry: true,
    })
    expect(nativeTextInputProps({ type: 'email' })).toEqual({
      editable: true,
      keyboardType: 'email-address',
    })
    expect(nativeTextInputProps({ type: 'text' })).toEqual({ editable: true })
  })

  it('holds many lines for a textarea, with `rows` as its number of lines', () => {
    expect(nativeTextInputProps({ tag: 'textarea', rows: '3' })).toEqual({
      editable: true,
      multiline: true,
      numberOfLines: 3,
    })
  })
})

describe('phoneAutoComplete', () => {
  it('keeps a hint a phone knows and leaves out the others', () => {
    expect(phoneAutoComplete('email')).toBe('email')
    expect(phoneAutoComplete('off')).toBe('off')
    expect(phoneAutoComplete('on')).toBeUndefined()
    expect(phoneAutoComplete(undefined)).toBeUndefined()
  })
})
