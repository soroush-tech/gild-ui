import { describe, expect, it } from 'vitest'
import { createTheme } from '@gild-ui/core/theme'
import { darkTheme, type StyleTheme } from '../theme/themes'
import {
  selectionColor,
  selectionColorStyles,
  selectionIconShouldForwardProp,
  selectionIconStyles,
  selectionInputStyles,
  selectionLabelShouldForwardProp,
  selectionLabelStyles,
} from './selectionControl'

const theme = darkTheme as unknown as StyleTheme

describe('the styles Checkbox, Radio and Switch share', () => {
  it('hides the native input', () => {
    expect(selectionInputStyles).toMatchObject({ position: 'absolute', width: 0, opacity: 0 })
  })

  it('draws the icon at the theme icon size of the size, md by default', () => {
    expect(selectionIconStyles({ theme, size: 'lg' })).toMatchObject({
      fontSize: darkTheme.icon.lg,
      lineHeight: 0,
    })
    expect(selectionIconStyles({ theme }).fontSize).toBe(darkTheme.icon.md)
    expect(selectionIconShouldForwardProp('size')).toBe(false)
    expect(selectionIconShouldForwardProp('className')).toBe(true)
  })

  it('colors the label by its text color, else not at all', () => {
    expect(selectionLabelStyles({ theme, textColor: 'primary' })).toEqual({
      color: darkTheme.text.primary,
    })
    expect(selectionLabelStyles({ theme })).toEqual({})
    expect(selectionLabelShouldForwardProp('textColor')).toBe(false)
  })

  it("is the theme's selectionControl.color with no color, else the palette main; the theme picks the neutral", () => {
    expect(selectionColor(theme)).toBe(darkTheme.selectionControl.color)
    // `default` is a palette color as any other: a theme's own neutral for the three is apart from it.
    const own = createTheme(darkTheme, {
      selectionControl: { color: darkTheme.palette.info.main },
    }) as unknown as StyleTheme
    expect(selectionColor(own)).toBe(darkTheme.palette.info.main)
    expect(selectionColor(own, 'default')).toBe(darkTheme.palette.default.main)
    expect(selectionColorStyles({ theme, color: 'success' })).toEqual({
      color: darkTheme.palette.success.main,
    })
    const themed = createTheme(darkTheme, {
      defaults: { neutralColor: 'primary' },
    }) as unknown as StyleTheme
    expect(selectionColor(themed)).toBe(darkTheme.palette.primary.main)
  })
})
