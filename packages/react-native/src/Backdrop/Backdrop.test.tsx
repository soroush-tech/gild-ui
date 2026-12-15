import { act, render } from '@testing-library/react'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { ThemeProvider } from '../ThemeProvider'
import { call, hostProps, painted } from '../../vitest.react-native'
import { Backdrop } from '.'

const renderThemed = (ui: React.ReactNode, theme = darkTheme) =>
  render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>)

describe('Backdrop', () => {
  it('lays a pressable over the view it is in, in the backdrop color of the theme', () => {
    const { container } = renderThemed(<Backdrop data-testid="backdrop" />)
    expect(container.querySelector('[data-host="Pressable"]')).not.toBeNull()
    expect(painted('backdrop')).toEqual({
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      backgroundColor: darkTheme.background.backdrop,
    })
  })

  it('calls onClick on a press', () => {
    const onClick = vi.fn()
    renderThemed(<Backdrop data-testid="backdrop" onClick={onClick} />)
    act(() => call('backdrop', 'onPress'))
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('takes another background, the style props, style and the aria attributes', () => {
    const { dim } = StyleSheet.create({ dim: { opacity: 0.5 } })
    renderThemed(
      <Backdrop
        data-testid="backdrop"
        bg="paper"
        p={2}
        style={dim}
        className="ignored"
        aria-hidden
      />
    )
    expect(painted('backdrop')).toMatchObject({
      backgroundColor: darkTheme.background.paper,
      padding: 16,
      opacity: 0.5,
    })
    expect(hostProps('backdrop')).toMatchObject({ 'aria-hidden': true })
  })

  it('applies theme.components.Backdrop', () => {
    const themes = defineThemes(
      { light: darkTheme },
      { Backdrop: { styleOverrides: { root: { opacity: 0.8 } } } }
    )
    renderThemed(<Backdrop data-testid="backdrop" />, themes.light)
    expect(painted('backdrop').opacity).toBe(0.8)
  })
})
