import { render } from '@testing-library/react'
import { createTheme, darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { ThemeProvider } from '../ThemeProvider'
import { hostProps, painted } from '#root/vitest.react-native'
import { Paper } from '.'

const renderThemed = (ui: React.ReactNode, theme = darkTheme) =>
  render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>)

describe('Paper', () => {
  it('is a column of the platform View with the background, corners and padding of a surface', () => {
    renderThemed(<Paper data-testid="paper" />)
    expect(document.querySelector('[data-host="View"]')).not.toBeNull()
    expect(painted('paper')).toMatchObject({
      display: 'flex',
      flexDirection: 'column',
      backgroundColor: darkTheme.background.paper,
      borderRadius: 0,
      padding: 16,
    })
  })

  it('draws its elevation as the shadow of the platform, one by default', () => {
    renderThemed(<Paper data-testid="paper" />)
    expect(painted('paper')).toMatchObject({
      shadowColor: darkTheme.shadow.color,
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: darkTheme.shadow.opacity,
      shadowRadius: 1,
      elevation: 1,
    })
    expect(painted('paper')).not.toHaveProperty('boxShadow')
  })

  it('draws a higher surface higher, and a flat one with no shadow', () => {
    renderThemed(
      <>
        <Paper data-testid="high" elevation={8} />
        <Paper data-testid="flat" elevation={0} />
      </>
    )
    expect(painted('high')).toMatchObject({
      shadowOffset: { width: 0, height: 4 },
      shadowRadius: 8,
      elevation: 8,
    })
    expect(painted('flat')).not.toHaveProperty('elevation')
    expect(painted('flat')).not.toHaveProperty('shadowColor')
  })

  it('takes its border of the theme, and runs no transition', () => {
    renderThemed(
      <Paper
        data-testid="paper"
        borderColor="primary"
        borderWidth="thin"
        borderStyle="dashed"
        transition="opacity 1s"
      />
    )
    expect(painted('paper')).toMatchObject({
      borderColor: darkTheme.border.primary,
      borderWidth: 1,
      borderStyle: 'dashed',
    })
    expect(painted('paper')).not.toHaveProperty('transition')
  })

  it('takes its padding, background and corners, and those of the theme defaults', () => {
    renderThemed(<Paper data-testid="own" p={1} bg="default" borderRadius="md" />)
    expect(painted('own')).toMatchObject({
      padding: 8,
      backgroundColor: darkTheme.background.default,
      borderRadius: 8,
    })
    renderThemed(
      <Paper data-testid="themed" />,
      createTheme(darkTheme, { defaults: { surfaceBg: 'default', surfaceRadius: 'md' } })
    )
    expect(painted('themed')).toMatchObject({
      backgroundColor: darkTheme.background.default,
      borderRadius: 8,
    })
  })

  it('takes `style`, `aria-*` and theme.components.Paper', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.5 } })
    const themes = defineThemes(
      { dark: darkTheme },
      { Paper: { styleOverrides: { root: { zIndex: 3 } } } }
    )
    renderThemed(<Paper data-testid="paper" style={sheet.own} aria-label="Card" />, themes.dark)
    expect(hostProps('paper')).toMatchObject({ 'aria-label': 'Card' })
    expect(painted('paper')).toMatchObject({ opacity: 0.5, zIndex: 3 })
  })
})
