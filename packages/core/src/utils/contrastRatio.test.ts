import { describe, it, expect } from 'vitest'
import { contrastRatio } from './contrastRatio'

describe('contrastRatio', () => {
  it('is 21 for white on black, either way round', () => {
    expect(contrastRatio('#FFFFFF', '#000000')).toBe(21)
    expect(contrastRatio('#000000', '#FFFFFF')).toBe(21)
  })

  it('is 1 for a color on itself', () => {
    expect(contrastRatio('#777777', '#777777')).toBe(1)
  })

  it('matches the published ratio of a mid grey on white', () => {
    // #767676 is the lightest grey that holds 4.5:1 on white.
    expect(contrastRatio('#767676', '#FFFFFF')).toBeCloseTo(4.54, 2)
  })

  it('reads the dark end of a channel on the linear segment', () => {
    expect(contrastRatio('#0A0A0A', '#000000')).toBeCloseTo(1.06, 2)
  })

  it('paints a translucent foreground over the background first', () => {
    // White at 50% on black paints #808080.
    expect(contrastRatio('#FFFFFF80', '#000000')).toBeCloseTo(
      contrastRatio('#808080', '#000000'),
      2
    )
    expect(contrastRatio('#FFFFFF00', '#000000')).toBe(1)
    expect(contrastRatio('#FFFFFFFF', '#000000')).toBe(21)
  })
})
