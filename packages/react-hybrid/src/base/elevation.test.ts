import { darkTheme } from '@gild-ui/core/theme'
import type { StyleTheme } from '../engine/styleEngine'
import { controlThumbShadow } from '@gild-ui/shared/styles/controlThumb'
import { controlThumbShadowStyle, elevationStyle } from './elevation'

// The theme as a style function is given it: the same object on both runs here.
const theme = darkTheme as unknown as StyleTheme

describe('elevationStyle', () => {
  it("is the theme's box-shadow on the web, and the platform's shadow on a phone", () => {
    expect(elevationStyle(theme, 3)).toEqual({
      web: { boxShadow: darkTheme.shadows[3] },
      native: {
        shadowColor: darkTheme.shadow.color,
        shadowOffset: { width: 0, height: 1.5 },
        shadowOpacity: darkTheme.shadow.opacity,
        shadowRadius: 3,
        elevation: 3,
      },
    })
  })

  it('falls half its elevation below a surface on a phone, as Android draws it, and 1 at least', () => {
    expect(elevationStyle(theme, 8).native).toMatchObject({
      shadowOffset: { width: 0, height: 4 },
      shadowRadius: 8,
    })
    expect(elevationStyle(theme, 1).native).toMatchObject({
      shadowOffset: { width: 0, height: 1 },
      shadowRadius: 1,
    })
  })

  it('draws no shadow on a phone at 0', () => {
    expect(elevationStyle(theme, 0)).toEqual({
      web: { boxShadow: darkTheme.shadows[0] },
      native: false,
    })
  })
})

describe('controlThumbShadowStyle', () => {
  it("is the controls' thumb shadow on the web, and the first elevation on a phone", () => {
    expect(controlThumbShadowStyle(theme)).toEqual({
      web: { boxShadow: controlThumbShadow(theme) },
      native: elevationStyle(theme, 1).native,
    })
  })
})
