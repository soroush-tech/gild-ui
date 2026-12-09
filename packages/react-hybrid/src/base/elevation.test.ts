import { darkTheme } from '@gild-ui/core/theme'
import type { StyleTheme } from '../engine/styleEngine'
import { elevationStyle } from './elevation'

// The theme as a style function is given it: the same object on both runs here.
const theme = darkTheme as unknown as StyleTheme

describe('elevationStyle', () => {
  it("is the theme's box-shadow on the web, and the platform's shadow on a phone", () => {
    expect(elevationStyle(theme, 3)).toEqual({
      web: { boxShadow: darkTheme.shadows[3] },
      native: {
        shadowColor: darkTheme.shadow.color,
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: darkTheme.shadow.opacity,
        shadowRadius: 3,
        elevation: 3,
      },
    })
  })

  it('draws no shadow on a phone at 0', () => {
    expect(elevationStyle(theme, 0)).toEqual({
      web: { boxShadow: darkTheme.shadows[0] },
      native: false,
    })
  })
})
