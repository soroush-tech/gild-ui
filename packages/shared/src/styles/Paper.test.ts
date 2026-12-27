import { describe, expect, it } from 'vitest'
import { lightTheme } from '@gild-ui/core/theme'
import { darkTheme } from '../theme/themes'
import { paperShouldForwardProp, paperStyles, paperTextStyles } from './Paper'

describe('the styles of Paper', () => {
  it('resolves the shadow and the border against the theme', () => {
    expect(
      paperStyles({
        theme: darkTheme,
        elevation: 2,
        borderColor: 'primary',
        borderWidth: 'thin',
        borderStyle: 'dashed',
        transition: 'box-shadow 1s',
      })
    ).toEqual({
      boxShadow: darkTheme.shadows[2],
      borderColor: darkTheme.border.primary,
      borderWidth: darkTheme.borderWidths.thin,
      borderStyle: 'dashed',
      transition: 'box-shadow 1s',
    })
  })

  it('keeps its own props from the element', () => {
    expect(paperShouldForwardProp('elevation')).toBe(false)
    expect(paperShouldForwardProp('borderStyle')).toBe(false)
    expect(paperShouldForwardProp('id')).toBe(true)
  })

  it('sets the text of its own theme, read on a surface in a theme other than the page', () => {
    expect(paperTextStyles({ theme: darkTheme })).toEqual({ color: darkTheme.text.initial })
    expect(paperTextStyles({ theme: lightTheme })).toEqual({ color: lightTheme.text.initial })
  })
})
