import { describe, expect, it } from 'vitest'
import { darkTheme, type StyleTheme } from '../theme/themes'
import { typographyShouldForwardProp, typographyStyles, typographySystemProps } from './Typography'

// The styles read the theme as the engine hands it over; its real values stand in for the variables.
const theme = darkTheme as unknown as StyleTheme
const [variants, align, gutter, noWrap] = typographyStyles

describe('the styles of Typography', () => {
  it('writes the size, weight, spacing and case of a variant, body1 by default', () => {
    expect(variants({ theme })).toEqual({
      fontSize: darkTheme.fontSizes[2],
      fontWeight: darkTheme.fontWeights.normal,
    })
    expect(variants({ theme, variant: 'overline' })).toEqual({
      fontSize: darkTheme.fontSizes[0],
      fontWeight: darkTheme.fontWeights.medium,
      letterSpacing: darkTheme.letterSpacings.wider,
      textTransform: 'uppercase',
    })
    expect(variants({ theme, variant: 'inherit' })).toEqual({})
  })

  it('aligns, keeps a margin below and keeps to one line when asked', () => {
    expect(align({ theme, align: 'center' })).toEqual({ textAlign: 'center' })
    expect(align({ theme })).toEqual({})
    expect(gutter({ theme, gutterBottom: true })).toEqual({ marginBottom: '0.5em' })
    expect(gutter({ theme })).toEqual({})
    expect(noWrap({ theme, noWrap: true })).toEqual({
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
    })
    expect(noWrap({ theme })).toEqual({})
  })

  it('keeps its own props from the element, and resolves its colors against the theme', () => {
    expect(typographyShouldForwardProp('noWrap')).toBe(false)
    expect(typographyShouldForwardProp('id')).toBe(true)
    const colors = typographySystemProps[2]
    expect(colors({ theme: darkTheme, color: 'primary' })).toEqual({
      color: darkTheme.text.primary,
    })
  })
})
