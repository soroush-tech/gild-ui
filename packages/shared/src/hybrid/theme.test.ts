import { darkTheme } from '../theme/themes'
import { HYBRID_LENGTH_KEYS, lengthInPoints, toPhoneTheme } from './theme'

describe('hybrid/theme', () => {
  it('names the scales the binding for phones reads as lengths', () => {
    expect(HYBRID_LENGTH_KEYS).toEqual([
      'space',
      'sizes',
      'radii',
      'fontSizes',
      'borderWidths',
      'letterSpacings',
      'icon',
    ])
  })

  it('writes a letter spacing in em as points, 16 to the em, for a phone', () => {
    const phone = toPhoneTheme(darkTheme)
    expect(phone.letterSpacings).toEqual({
      tighter: '-0.8px',
      tight: '-0.4px',
      normal: '0px',
      wide: '0.8px',
      wider: '1.6px',
      widest: '3.2px',
    })
    expect(phone.space).toBe(darkTheme.space)
  })

  it('keeps a letter spacing that is not in em', () => {
    const theme = { ...darkTheme, letterSpacings: { ...darkTheme.letterSpacings, wide: '2px' } }
    expect(toPhoneTheme(theme).letterSpacings.wide).toBe('2px')
  })

  it.each([
    ['1.25rem', 20],
    ['24px', 24],
    [12, 12],
  ])('reads %s as %s points on a phone', (length, points) => {
    expect(lengthInPoints(length)).toBe(points)
  })
})
