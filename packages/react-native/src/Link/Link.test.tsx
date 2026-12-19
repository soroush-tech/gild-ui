import { act, render } from '@testing-library/react'
import { lengthInPoints } from '@gild-ui/shared/hybrid/theme'
import { createTheme, darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { ThemeProvider } from '../ThemeProvider'
import { call, hostProps, Linking, painted } from '../../vitest.react-native'
import { Link } from '.'

const renderThemed = (ui: React.ReactNode, theme = darkTheme) =>
  render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>)

/** A press as the platform gives it, which the app may prevent. */
const press = (prevent = false) => {
  let prevented = false
  const event = {
    preventDefault: () => (prevented = true),
    isDefaultPrevented: () => prevented,
  }
  if (prevent) event.preventDefault()
  return event
}

describe('Link', () => {
  it('is an underlined text in the accent color, a link to the screen reader', () => {
    const { container } = renderThemed(
      <Link data-testid="link" href="https://example.com">
        Docs
      </Link>
    )
    expect(container.querySelector('[data-host="Text"]')?.textContent).toBe('Docs')
    expect(hostProps('link').role).toBe('link')
    expect(painted('link')).toMatchObject({
      color: darkTheme.text.primary,
      textDecorationLine: 'underline',
    })
  })

  it('opens its href in the system on a press', () => {
    const onClick = vi.fn()
    renderThemed(
      <Link data-testid="link" href="https://example.com" target="_blank" onClick={onClick}>
        Docs
      </Link>
    )
    const event = press()
    act(() => call('link', 'onPress', event))
    expect(onClick).toHaveBeenCalledWith(event)
    expect(Linking.openURL).toHaveBeenCalledWith('https://example.com')
  })

  it("leaves the address to the app's navigation when onClick prevents the press", () => {
    const navigate = vi.fn()
    renderThemed(
      <Link
        data-testid="link"
        href="/profile"
        onClick={(event) => {
          event.preventDefault()
          navigate('Profile')
        }}
      >
        Profile
      </Link>
    )
    act(() => call('link', 'onPress', press()))
    expect(navigate).toHaveBeenCalledWith('Profile')
    expect(Linking.openURL).not.toHaveBeenCalled()
  })

  it('opens nothing without a href', () => {
    renderThemed(<Link data-testid="link">Text</Link>)
    act(() => call('link', 'onPress', press()))
    expect(Linking.openURL).not.toHaveBeenCalled()
  })

  it('draws no underline for hover or none: a phone has no hover', () => {
    renderThemed(
      <>
        <Link data-testid="hover" underline="hover">
          a
        </Link>
        <Link data-testid="none" underline="none">
          b
        </Link>
      </>
    )
    expect(painted('hover').textDecorationLine).toBe('none')
    expect(painted('none').textDecorationLine).toBe('none')
  })

  it('takes a color, a variant, style and the aria attributes', () => {
    const { dim } = StyleSheet.create({ dim: { opacity: 0.5 } })
    renderThemed(
      <Link
        data-testid="link"
        color="secondary"
        variant="h2"
        rel="author"
        style={dim}
        aria-label="Docs"
      >
        Docs
      </Link>
    )
    expect(painted('link')).toMatchObject({ color: darkTheme.text.secondary, opacity: 0.5 })
    expect(painted('link').fontSize).toBe(
      lengthInPoints(darkTheme.fontSizes[darkTheme.typography.h2.fontSize ?? 0])
    )
    expect(hostProps('link')).toMatchObject({ 'aria-label': 'Docs', role: 'link' })
  })

  describe('theme', () => {
    it('takes the underline and the accent color of the theme defaults', () => {
      const theme = createTheme(darkTheme, {
        defaults: { linkUnderline: 'none', accentTextColor: 'secondary' },
      })
      renderThemed(<Link data-testid="link">Docs</Link>, theme)
      expect(painted('link')).toMatchObject({
        color: darkTheme.text.secondary,
        textDecorationLine: 'none',
      })
    })

    it('applies theme.components.Link', () => {
      const themes = defineThemes(
        { light: darkTheme },
        { Link: { styleOverrides: { root: { letterSpacing: 1 } } } }
      )
      renderThemed(<Link data-testid="link">Docs</Link>, themes.light)
      expect(painted('link').letterSpacing).toBe(1)
    })
  })
})
