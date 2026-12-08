import { describe, expect, it } from 'vitest'
import { darkTheme, lightTheme } from '@gild-ui/core/theme'
import { colorSchemesOf } from './themeSet'

describe('colorSchemesOf', () => {
  it("takes each theme's own colour scheme", () => {
    expect(colorSchemesOf({ day: lightTheme, night: darkTheme }, undefined)).toEqual({
      day: 'light',
      night: 'dark',
    })
  })

  it('lets the given schemes win, and leaves out a theme with none', () => {
    expect(
      colorSchemesOf({ light: darkTheme, dark: lightTheme, plain: {} }, { light: 'light' })
    ).toEqual({ light: 'light', dark: 'light' })
  })
})
