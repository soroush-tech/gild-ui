import { render } from '@testing-library/react'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { ThemeProvider } from '../ThemeProvider'
import { hostProps, painted } from '../../vitest.react-native'
import { AppBar } from '.'

/** A length of the theme in points, as the binding reads it. */
const points = (length: string | number) => Number.parseFloat(String(length))

const renderThemed = (ui: React.ReactNode, theme = darkTheme) =>
  render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>)

describe('AppBar', () => {
  it('is a platform View across the width, above the page, with the padding of its size', () => {
    renderThemed(<AppBar data-testid="bar" />)
    expect(document.querySelector('[data-host="View"]')).not.toBeNull()
    const md = darkTheme.sizes.md
    expect(painted('bar')).toMatchObject({
      display: 'flex',
      flexDirection: 'column',
      flexShrink: 0,
      width: '100%',
      zIndex: darkTheme.zOrder.appBar,
      paddingTop: points(darkTheme.space[md.paddingTop]),
      paddingLeft: points(darkTheme.space[md.paddingLeft]),
    })
    expect(painted('bar')).not.toHaveProperty('fontSize')
  })

  it('draws its elevation as the shadow of the platform, four by default', () => {
    renderThemed(
      <>
        <AppBar data-testid="bar" />
        <AppBar data-testid="flat" elevation={0} />
      </>
    )
    expect(painted('bar')).toMatchObject({ shadowOffset: { width: 0, height: 4 }, elevation: 4 })
    expect(painted('flat')).not.toHaveProperty('elevation')
  })

  it('takes its color, size and the style props of Flex, without a blur', () => {
    renderThemed(
      <AppBar
        data-testid="bar"
        color="paper"
        size="sm"
        blur
        flexDirection="row"
        alignItems="center"
        borderBottom="1px solid red"
      />
    )
    expect(painted('bar')).toMatchObject({
      backgroundColor: darkTheme.background.paper,
      paddingTop: points(darkTheme.space[darkTheme.sizes.sm.paddingTop]),
      flexDirection: 'row',
      alignItems: 'center',
      width: '100%',
    })
    expect(painted('bar')).not.toHaveProperty('backdropFilter')
    expect(hostProps('bar')).not.toHaveProperty('blur')
  })

  it.each([
    ['fixed', 'absolute'],
    ['sticky', 'relative'],
    ['absolute', 'absolute'],
    ['relative', 'relative'],
  ] as const)('places a %s bar as %s, and lets zIndex win', (position, native) => {
    renderThemed(<AppBar data-testid="bar" position={position} top={0} zIndex={9} />)
    expect(painted('bar')).toMatchObject({ position: native, top: 0, zIndex: 9 })
  })

  it('takes `style`, `aria-*` and theme.components.AppBar', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.5 } })
    const themes = defineThemes(
      { dark: darkTheme },
      { AppBar: { styleOverrides: { root: { minHeight: 56 } } } }
    )
    renderThemed(<AppBar data-testid="bar" style={sheet.own} aria-label="Top" />, themes.dark)
    expect(hostProps('bar')).toMatchObject({ 'aria-label': 'Top' })
    expect(painted('bar')).toMatchObject({ opacity: 0.5, minHeight: 56 })
  })
})
