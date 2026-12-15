import { describe, expect, it } from 'vitest'
import { darkTheme, type StyleTheme } from '../theme/themes'
import {
  textInputInputStyles,
  textInputShouldForwardInputProp,
  textInputShouldForwardProp,
  textInputStyles,
  textInputSystemProps,
  textInputTextareaStyles,
} from './TextInput'

const theme = darkTheme as unknown as StyleTheme
const { palette } = darkTheme
const [base, , radius, border, focusWithin, focusVisible, background, layout] = textInputStyles

describe('the root of TextInput', () => {
  it('is an inline box', () => {
    expect(base).toMatchObject({ display: 'inline-flex', alignItems: 'center' })
  })

  it('draws its border in its color, or the error color', () => {
    expect(border({ theme })).toEqual({ borderColor: palette.primary.light })
    expect(border({ theme, color: 'secondary', error: true })).toEqual({
      borderColor: palette.error.main,
    })
    expect(focusWithin({ theme })).toEqual({
      '&:focus-within': { borderColor: palette.primary.main },
    })
    expect(focusWithin({ theme, error: true })).toEqual({
      '&:focus-within': { borderColor: palette.error.main },
    })
    expect(focusVisible({ theme, color: 'secondary' })).toEqual({
      '&:has(:focus-visible)': {
        outline: `2px solid ${palette.secondary.main}`,
        outlineOffset: '2px',
      },
    })
    expect(focusVisible({ theme, error: true })).toEqual({
      '&:has(:focus-visible)': { outline: `2px solid ${palette.error.main}`, outlineOffset: '2px' },
    })
  })

  it('rounds the corners of a boxed variant only', () => {
    expect(radius({ theme, borderRadius: 'md' })).toEqual({ borderRadius: darkTheme.radii.md })
    expect(radius({ theme, variant: 'outlined', borderRadius: 'md' })).toEqual({
      borderRadius: darkTheme.radii.md,
    })
    expect(radius({ theme, variant: 'underline', borderRadius: 'md' })).toEqual({})
    expect(radius({ theme, variant: 'text', borderRadius: 'md' })).toEqual({})
    expect(radius({ theme })).toEqual({})
  })

  it('sets the value in its text color, or in its accent color', () => {
    expect(background({ theme, textColor: 'secondary' })).toMatchObject({
      backgroundColor: darkTheme.background.terminal,
      color: darkTheme.text.secondary,
    })
    expect(background({ theme })).toMatchObject({ color: palette.primary.main })
    expect(background({ theme, color: 'secondary' })).toMatchObject({
      color: palette.secondary.main,
    })
  })

  it('is as wide as the theme says, fills its row, and dims when disabled', () => {
    expect(layout({ theme })).toEqual({ minWidth: '12rem' })
    expect(layout({ theme, fullWidth: true, disabled: true })).toEqual({
      minWidth: '12rem',
      display: 'flex',
      width: '100%',
      opacity: 0.5,
      cursor: 'not-allowed',
      pointerEvents: 'none',
    })
  })

  it('takes the width style props', () => {
    expect(textInputSystemProps[1]({ theme: darkTheme, maxWidth: '20rem' })).toEqual({
      maxWidth: '20rem',
    })
  })

  it('keeps its own props from the element', () => {
    expect(textInputShouldForwardProp('error')).toBe(false)
    expect(textInputShouldForwardProp('id')).toBe(true)
  })
})

describe('the native element of TextInput', () => {
  it('pads and sizes its text by the size token, as an input and as a textarea', () => {
    const [native, size] = textInputInputStyles
    const sm = darkTheme.sizes.sm
    expect(native).toMatchObject({ flex: 1, border: 'none', outline: 'none' })
    expect(size({ theme, size: 'sm' })).toEqual({
      paddingTop: darkTheme.space[sm.paddingTop],
      paddingBottom: darkTheme.space[sm.paddingBottom],
      paddingLeft: darkTheme.space[sm.paddingLeft],
      paddingRight: darkTheme.space[sm.paddingRight],
      fontSize: darkTheme.fontSizes[sm.fontSize],
    })
    expect(textInputTextareaStyles[1]).toEqual({ resize: 'none', overflow: 'auto' })
  })

  it('does not pass the size token on as the native size', () => {
    expect(textInputShouldForwardInputProp('size')).toBe(false)
    expect(textInputShouldForwardInputProp('rows')).toBe(true)
  })
})
