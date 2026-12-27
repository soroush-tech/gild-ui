import { describe, expect, it } from 'vitest'
import { darkTheme, type StyleTheme } from '../theme/themes'
import {
  checkboxAriaChecked,
  checkboxBaseStyles,
  checkboxColorStyles,
  checkboxFullWidthStyles,
  checkboxIconClasses,
  checkboxShouldForwardProp,
  checkboxState,
} from './Checkbox'

const theme = darkTheme as unknown as StyleTheme

describe('the styles of Checkbox', () => {
  it('keeps its look props and the style props off the label', () => {
    for (const prop of ['color', 'size', 'disabled', 'fullWidth', 'm']) {
      expect(checkboxShouldForwardProp(prop)).toBe(false)
    }
    expect(checkboxShouldForwardProp('htmlFor')).toBe(true)
  })

  it("is unchecked in the controls' track, and checked or indeterminate in its palette pair", () => {
    const { main, contrastText } = darkTheme.palette.error
    expect(checkboxColorStyles({ theme, color: 'error' })).toEqual({
      '& .cb-unchecked': { color: darkTheme.control.track },
      '& .cb-checked, & .cb-indeterminate': { color: main },
      '& .cb-checked .cb-mark': { stroke: contrastText },
      '& .cb-indeterminate .cb-mark': { fill: contrastText },
    })
  })

  it('shows the icon of the input state, with a focus ring, dimmed when disabled', () => {
    const styles = checkboxBaseStyles({ theme, color: 'default' })
    expect(styles).toMatchObject({ display: 'inline-flex', cursor: 'pointer', gap: theme.space[1] })
    expect(styles).not.toHaveProperty('opacity')
    expect(styles['& input:indeterminate ~ span > .cb-checked']).toEqual({ display: 'none' })
    expect(styles['&:has(input:focus-visible) > span:first-of-type'].outline).toBe(
      `2px solid ${darkTheme.palette.primary.main}`
    )
    expect(checkboxBaseStyles({ theme, color: 'default', disabled: true })).toMatchObject({
      cursor: 'not-allowed',
      opacity: 0.5,
    })
    expect(Object.values(checkboxIconClasses)).toEqual([
      'cb-unchecked',
      'cb-checked',
      'cb-indeterminate',
      'cb-mark',
    ])
  })

  it('fills its row when full width', () => {
    expect(checkboxFullWidthStyles({ fullWidth: true })).toEqual({ display: 'flex', width: '100%' })
    expect(checkboxFullWidthStyles({})).toEqual({})
  })

  it('is indeterminate over checked, and tells a screen reader mixed', () => {
    expect(checkboxState(false, false)).toBe('unchecked')
    expect(checkboxState(true, false)).toBe('checked')
    expect(checkboxState(true, true)).toBe('indeterminate')
    expect(checkboxAriaChecked('indeterminate')).toBe('mixed')
    expect(checkboxAriaChecked('checked')).toBe(true)
    expect(checkboxAriaChecked('unchecked')).toBe(false)
  })
})
