import { describe, expect, it } from 'vitest'
import { darkTheme } from '../theme/themes'
import { paperShouldForwardProp, paperStyles } from './Paper'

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
})
