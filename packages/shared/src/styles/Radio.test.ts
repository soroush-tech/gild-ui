import { describe, expect, it } from 'vitest'
import { darkTheme, type StyleTheme } from '../theme/themes'
import {
  isRadioChecked,
  radioBaseStyles,
  radioColorStyles,
  radioIconClasses,
  radioShouldForwardProp,
} from './Radio'

const theme = darkTheme as unknown as StyleTheme

describe('the styles of Radio', () => {
  it('keeps its look props and the style props off the label', () => {
    for (const prop of ['color', 'size', 'disabled', 'mt']) {
      expect(radioShouldForwardProp(prop)).toBe(false)
    }
    expect(radioShouldForwardProp('htmlFor')).toBe(true)
  })

  it("is unchecked in the controls' track, and chosen in its palette color's main", () => {
    expect(radioColorStyles({ theme, color: 'info' })).toEqual({
      '& .rb-unchecked': { color: darkTheme.control.track },
      '& .rb-checked': { color: darkTheme.palette.info.main },
    })
  })

  it('shows the icon of the input state, with a round focus ring, dimmed when disabled', () => {
    const styles = radioBaseStyles({ theme, color: 'default' })
    expect(styles).toMatchObject({ cursor: 'pointer', gap: theme.space[1] })
    expect(styles['& input:checked ~ span > .rb-unchecked']).toEqual({ display: 'none' })
    expect(styles['&:has(input:focus-visible) > span:first-of-type'].borderRadius).toBe('50%')
    expect(radioBaseStyles({ theme, color: 'default', disabled: true })).toMatchObject({
      cursor: 'not-allowed',
      opacity: 0.5,
    })
    expect(radioIconClasses).toEqual({ unchecked: 'rb-unchecked', checked: 'rb-checked' })
  })

  it('is checked by its own prop, else by the value of its group, else unknown', () => {
    expect(isRadioChecked(true, 'a', 'b')).toBe(true)
    expect(isRadioChecked(false, 'a', 'a')).toBe(false)
    expect(isRadioChecked(undefined, 'a', 'a')).toBe(true)
    expect(isRadioChecked(undefined, 'a', 'b')).toBe(false)
    expect(isRadioChecked(undefined, 'a', undefined)).toBeUndefined()
  })
})
