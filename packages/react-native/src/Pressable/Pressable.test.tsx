import { createRef } from 'react'
import { act, render } from '@testing-library/react'
import { createTheme, darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet, alpha } from '..'
import { ThemeProvider } from '../ThemeProvider'
import { call, finger, hostProps, Linking, painted } from '../../vitest.react-native'
import { Pressable } from '.'

const renderThemed = (ui: React.ReactNode, theme = darkTheme) =>
  render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>)

/** The style of the pressable while a finger holds it. */
const held = (testID: string) => {
  act(() => finger.down(testID))
  const style = painted(testID)
  act(() => finger.up(testID))
  return style
}

describe('Pressable', () => {
  it('is the platform pressable, a button to the screen reader, with no look of its own', () => {
    const { container } = renderThemed(<Pressable data-testid="press">content</Pressable>)
    expect(container.querySelector('[data-host="Pressable"]')?.textContent).toBe('content')
    expect(hostProps('press')).toMatchObject({ role: 'button', disabled: false })
    expect(painted('press')).toEqual({})
    expect(held('press')).toEqual({})
  })

  it('calls onClick on a press', () => {
    const onClick = vi.fn()
    renderThemed(<Pressable data-testid="press" onClick={onClick} />)
    act(() => call('press', 'onPress', { type: 'press' }))
    expect(onClick).toHaveBeenCalledWith({ type: 'press' })
    expect(Linking.openURL).not.toHaveBeenCalled()
  })

  it('opens its href in the system, as a link', () => {
    renderThemed(<Pressable data-testid="press" href="https://example.com" target="_blank" />)
    expect(hostProps('press').role).toBe('link')
    act(() => call('press', 'onPress'))
    expect(Linking.openURL).toHaveBeenCalledWith('https://example.com')
  })

  it('dims while held with feedback="opacity"', () => {
    renderThemed(<Pressable data-testid="press" feedback="opacity" activeOpacity={0.4} />)
    expect(painted('press').opacity).toBeUndefined()
    expect(held('press').opacity).toBe(0.4)
  })

  it('tints while held with feedback="highlight", in its color', () => {
    renderThemed(<Pressable data-testid="press" feedback="highlight" color="secondary" />)
    expect(held('press').backgroundColor).toBe(alpha(darkTheme.palette.secondary.main, 0.125))
  })

  it('is disabled with no feedback while disabled', () => {
    renderThemed(<Pressable data-testid="press" feedback="opacity" disabled />)
    expect(hostProps('press').disabled).toBe(true)
    expect(held('press').opacity).toBeUndefined()
  })

  it('takes the style props, style and the aria attributes, and accepts the web-only props', () => {
    const { dim } = StyleSheet.create({ dim: { opacity: 0.5 } })
    const ref = createRef<HTMLElement>()
    renderThemed(
      <Pressable
        ref={ref}
        data-testid="press"
        as="button"
        type="submit"
        rel="author"
        onKeyDown={() => {}}
        onKeyUp={() => {}}
        m={2}
        fontSize={3}
        style={dim}
        className="ignored"
        aria-label="Open"
      />
    )
    expect(painted('press')).toEqual({ margin: 16, opacity: 0.5 })
    expect(hostProps('press')).toMatchObject({ 'aria-label': 'Open' })
    expect(hostProps('press').type).toBeUndefined()
    expect(hostProps('press').onKeyDown).toBeUndefined()
  })

  describe('theme', () => {
    it('gives the default props of theme.components.Pressable, and its styles', () => {
      const themes = defineThemes(
        { light: darkTheme },
        {
          Pressable: {
            defaultProps: { feedback: 'opacity', activeOpacity: 0.3 },
            styleOverrides: { root: { flex: 1 } },
          },
        }
      )
      renderThemed(<Pressable data-testid="press" />, themes.light)
      expect(painted('press').flex).toBe(1)
      expect(held('press').opacity).toBe(0.3)
    })

    it('takes the color of the default props, or of the theme defaults', () => {
      const themes = defineThemes(
        { light: darkTheme },
        { Pressable: { defaultProps: { feedback: 'highlight', color: 'error' } } }
      )
      renderThemed(<Pressable data-testid="press" />, themes.light)
      expect(held('press').backgroundColor).toBe(alpha(darkTheme.palette.error.main, 0.125))
      const theme = createTheme(darkTheme, { defaults: { color: 'secondary' } })
      renderThemed(<Pressable data-testid="other" feedback="highlight" />, theme)
      expect(held('other').backgroundColor).toBe(alpha(darkTheme.palette.secondary.main, 0.125))
    })
  })
})
