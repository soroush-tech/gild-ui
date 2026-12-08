import { describe, expect, it } from 'vitest'
import { darkTheme } from '../theme/themes'
import { iconColor, iconShouldForwardProp, iconSize, iconStyles, iconSystemProps } from './Icon'

describe('the styles of Icon', () => {
  it('fills its shapes with the color of the text', () => {
    expect(iconStyles).toEqual({ fill: 'currentColor' })
  })

  it('reads a size of the theme as that size, and any other size as a length', () => {
    expect(iconSize(darkTheme, 'sm')).toBe(darkTheme.icon.sm)
    expect(iconSize(darkTheme, '2rem')).toBe('2rem')
    expect(iconSize(darkTheme, 20)).toBe(20)
  })

  it("takes the theme's icon size with no size, else lg", () => {
    expect(iconSize(darkTheme, undefined)).toBe(darkTheme.icon.lg)
    expect(iconSize({ ...darkTheme, defaults: { iconSize: 'md' } }, undefined)).toBe(
      darkTheme.icon.md
    )
  })

  it("takes the color given, else the theme's accent text color, else primary", () => {
    expect(iconColor(darkTheme, 'secondary')).toBe('secondary')
    expect(iconColor(darkTheme, undefined)).toBe('primary')
    expect(iconColor({ defaults: { accentTextColor: 'error' } }, undefined)).toBe('error')
  })

  it('forwards the attributes of the element, and resolves its color against the theme', () => {
    expect(iconShouldForwardProp('viewBox')).toBe(true)
    expect(iconShouldForwardProp('m')).toBe(false)
    const colors = iconSystemProps[2]
    expect(colors({ theme: darkTheme, color: 'secondary' })).toEqual({
      color: darkTheme.text.secondary,
    })
  })
})
