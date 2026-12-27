import { describe, it, expect } from 'vitest'
import { darkTheme } from '../theme/themes'
import { createTheme } from '@gild-ui/core/theme'
import { getFocusRing, getInputMinWidth, getInputPaper } from './inputStyles'

describe('getInputMinWidth', () => {
  it('is 12rem, or what the theme sets', () => {
    expect(getInputMinWidth(darkTheme)).toBe('12rem')
    expect(getInputMinWidth(createTheme(darkTheme, { defaults: { inputMinWidth: '8rem' } }))).toBe(
      '8rem'
    )
  })
})

describe('getFocusRing', () => {
  it('is a ring in the color, or in the error color while it is in error', () => {
    expect(getFocusRing(darkTheme, 'secondary')).toEqual({
      outline: `2px solid ${darkTheme.palette.secondary.main}`,
      outlineOffset: '2px',
    })
    expect(getFocusRing(darkTheme, 'secondary', true).outline).toBe(
      `2px solid ${darkTheme.palette.error.main}`
    )
  })
})

describe('getInputPaper', () => {
  it("is the controls' paper, the theme's input surface, or the surface given", () => {
    expect(getInputPaper(darkTheme)).toBe(darkTheme.control.paper)
    const terminal = createTheme(darkTheme, { defaults: { inputBg: 'terminal' } })
    expect(getInputPaper(terminal)).toBe(darkTheme.background.terminal)
    expect(getInputPaper(terminal, 'modal')).toBe(darkTheme.background.modal)
  })
})
