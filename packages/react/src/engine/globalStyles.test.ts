import { describe, it, expect } from 'vitest'
import { darkTheme } from '@gild-ui/shared/theme/themes'
import { createTheme } from '@gild-ui/core/theme'
import { globalStyles } from './globalStyles'

describe('globalStyles', () => {
  it('includes the box-sizing and table resets', () => {
    const { styles } = globalStyles(darkTheme)
    expect(styles).toContain('box-sizing:border-box;')
    expect(styles).toContain('border-collapse:collapse;')
  })

  it('resolves body colors and color-scheme from the theme', () => {
    const { styles } = globalStyles(darkTheme)
    expect(styles).toContain(darkTheme.colorScheme)
    expect(styles).toContain(darkTheme.background.primary)
    expect(styles).toContain(darkTheme.text.initial)
  })

  it("sets the page's font on html from theme.fonts.body, and none on body", () => {
    const { styles } = globalStyles(darkTheme)
    expect(/& html\{([^}]*)\}/.exec(styles)?.[1]).toContain(`font-family:${darkTheme.fonts.body};`)
    expect(/& body\{([^}]*)\}/.exec(styles)?.[1]).not.toContain('font-family')
  })

  it("takes the font of a theme's own fonts.body", () => {
    const theme = createTheme(darkTheme, { fonts: { body: 'Inter, sans-serif' } })
    expect(globalStyles(theme).styles).toContain('font-family:Inter, sans-serif;')
  })

  it('reflects a theme override', () => {
    const theme = createTheme(darkTheme, { background: { primary: '#123456' } })
    expect(globalStyles(theme).styles).toContain('#123456')
  })
})
