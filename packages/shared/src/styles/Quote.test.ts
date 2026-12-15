import { describe, expect, it } from 'vitest'
import { darkTheme, type StyleTheme } from '../theme/themes'
import { quoteStyles } from './Quote'

describe('the styles of Quote', () => {
  it('draws the primary border on the side its text starts', () => {
    expect(quoteStyles({ theme: darkTheme as unknown as StyleTheme })).toEqual({
      borderInlineStart: `2px solid ${darkTheme.border.primary}`,
    })
  })
})
