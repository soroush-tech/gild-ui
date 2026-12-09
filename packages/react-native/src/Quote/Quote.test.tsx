import { render } from '@testing-library/react'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { ThemeProvider } from '../ThemeProvider'
import { Typography } from '../Typography'
import { hostProps, painted } from '../../vitest.react-native'
import { Quote } from '.'

const renderThemed = (ui: React.ReactNode, theme = darkTheme) =>
  render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>)

describe('Quote', () => {
  it('is a platform View with its text, and the primary border on the side its text starts', () => {
    renderThemed(
      <Quote data-testid="quote">
        <Typography>Said</Typography>
      </Quote>
    )
    expect(document.querySelector('[data-host="View"]')?.textContent).toBe('Said')
    expect(painted('quote')).toMatchObject({
      borderStartWidth: 2,
      borderStartColor: darkTheme.border.primary,
      borderStyle: 'solid',
    })
    expect(painted('quote')).not.toHaveProperty('borderLeftWidth')
    expect(painted('quote')).not.toHaveProperty('borderInlineStart')
  })

  it('takes the style props of a View, `style`, `aria-*` and theme.components.Quote', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.5 } })
    const themes = defineThemes(
      { dark: darkTheme },
      { Quote: { styleOverrides: { root: { zIndex: 3 } } } }
    )
    renderThemed(
      <Quote data-testid="quote" pl={2} style={sheet.own} aria-label="Quotation" />,
      themes.dark
    )
    expect(hostProps('quote')).toMatchObject({ 'aria-label': 'Quotation' })
    expect(painted('quote')).toMatchObject({ paddingLeft: 16, opacity: 0.5, zIndex: 3 })
  })
})
