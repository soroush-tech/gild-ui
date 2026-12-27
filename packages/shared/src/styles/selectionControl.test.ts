import { describe, expect, it } from 'vitest'
import { darkTheme, type StyleTheme } from '../theme/themes'
import {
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
})
