import { createTokens } from '@umber-style/core'
import { describe, expect, it, vi } from 'vitest'
import { baseTheme } from './baseTheme'
import { darkTheme } from './darkTheme'
import { lightTheme } from './lightTheme'

// The theme writes its lengths with `px()` and `rem()`: on the web the same text as a length written
// by hand, so the variables the engine declares hold what they held, and no bare number is left for the
// engine's development check to warn about (`lengthKeys`, which gave one a unit, is deprecated).
const declare = (theme: object, reportBare = vi.fn()) => {
  const tokens = createTokens(theme, { prefix: 'gild' }, undefined, undefined, reportBare)
  return { declared: tokens.declare(theme as never), kept: tokens.readKept(theme as never) }
}

describe('the lengths of the theme', () => {
  it.each([
    ['base', baseTheme],
    ['light', lightTheme],
    ['dark', darkTheme],
  ])('leave the %s theme no bare number for the development check', (_, theme) => {
    const reportBare = vi.fn()
    declare(theme, reportBare)
    expect(reportBare).not.toHaveBeenCalled()
  })

  it('would be told of a bare number under a length scale', () => {
    const reportBare = vi.fn()
    declare({ fontSizes: [0, 12] }, reportBare)
    expect(reportBare).toHaveBeenCalledWith('fontSizes.1', 12, 'lengthKeys')
    expect(reportBare).not.toHaveBeenCalledWith('fontSizes.0', 0, 'lengthKeys')
  })

  it('are declared on the web as the CSS text they were written as before', () => {
    const { declared, kept } = declare(darkTheme)
    expect(declared).toMatchObject({
      '--gild-radii-sq': '0px',
      '--gild-radii-md': '8px',
      '--gild-border-widths-none': '0px',
      '--gild-border-widths-thin': '1px',
      '--gild-font-sizes-0': '12px',
      '--gild-font-sizes-6': '48px',
      '--gild-space-0': '0',
      '--gild-space-0-125': '1px',
      '--gild-space-2': '16px',
      '--gild-avatar-md': '40px',
      '--gild-icon-md': '1.25rem',
      '--gild-letter-spacings-wide': '0.05em',
      '--gild-blur': '12px',
    })
    expect(kept).toMatchObject({
      breakpoints: { xs: '0px', sm: '600px', xl: '1600px' },
      layout: {
        xs: { panels: { start: { width: '280px' }, end: { width: '360px' } } },
        lg: { panels: { end: { width: '412px' } }, content: { maxWidth: '1200px' } },
      },
    })
  })
})
