import { render } from '@testing-library/react'
import { createTheme, darkTheme, lightTheme } from '@gild-ui/core/theme'
import type { Theme } from '@gild-ui/shared/theme/themes'
import { platform } from '../../test/platform'
import { probe } from '../../test/probe'
import { useTheme } from '../useTheme'
import { ThemeProvider } from '.'

const theme = probe(useTheme)
const { Probe } = theme

describe('ThemeProvider', () => {
  it('gives its subtree the theme, as the platform reads it', () => {
    render(
      <ThemeProvider theme={lightTheme}>
        <Probe />
      </ThemeProvider>
    )
    expect(theme.last()?.name).toBe('light')
    // The theme is typed as the web's: a phone's lengths are numbers, and a length in em is its text,
    // which a styled component reads against its font size.
    expect(theme.last()?.space[2]).toBe(platform.select<unknown>({ web: '16px', native: 16 }))
    expect(theme.last()?.letterSpacings.wide).toBe('0.05em')
  })

  it('gives the built-in dark theme with no theme', () => {
    render(
      <ThemeProvider>
        <Probe />
      </ThemeProvider>
    )
    expect(theme.last()?.name).toBe('dark')
  })

  it('merges `defaults` in, and keeps one theme for an equal literal', () => {
    const { rerender } = render(
      <ThemeProvider theme={darkTheme} defaults={{ size: 'lg' }}>
        <Probe />
      </ThemeProvider>
    )
    const first = theme.last()
    expect(first?.defaults?.size).toBe('lg')
    rerender(
      <ThemeProvider theme={darkTheme} defaults={{ size: 'lg' }}>
        <Probe />
      </ThemeProvider>
    )
    expect(theme.last()).toBe(first)
  })

  it('completes a theme made without the helpers of its breakpoints', () => {
    const { breakpoints } = darkTheme
    const bare = { ...darkTheme, name: 'bare', breakpoints: { ...breakpoints } }
    delete (bare.breakpoints as Partial<typeof breakpoints>).up
    render(
      <ThemeProvider theme={bare}>
        <Probe />
      </ThemeProvider>
    )
    expect(typeof theme.last()?.breakpoints.up).toBe('function')
  })

  describe('in development', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    afterEach(() => {
      warn.mockClear()
      vi.unstubAllEnvs()
    })

    it("warns once about each problem of the theme's components", () => {
      const components = { Buton: {} }
      const theme = { ...darkTheme, components } as never as Theme
      render(
        <>
          <ThemeProvider theme={theme as never}>x</ThemeProvider>
          <ThemeProvider theme={{ ...theme, name: 'again' } as never}>y</ThemeProvider>
          <ThemeProvider theme={{ ...theme, components: { ...components } } as never}>
            z
          </ThemeProvider>
        </>
      )
      expect(warn).toHaveBeenCalledTimes(1)
    })

    it('warns about a palette colour the theme lacks', () => {
      const theme = createTheme(darkTheme, {})
      delete (theme.palette as Partial<typeof theme.palette>).primary
      render(<ThemeProvider theme={theme}>x</ThemeProvider>)
      expect(warn).toHaveBeenCalled()
    })

    it('says nothing in production', () => {
      vi.stubEnv('NODE_ENV', 'production')
      const theme = createTheme(darkTheme, {})
      delete (theme.palette as Partial<typeof theme.palette>).primary
      render(<ThemeProvider theme={theme}>x</ThemeProvider>)
      expect(warn).not.toHaveBeenCalled()
    })
  })
})
