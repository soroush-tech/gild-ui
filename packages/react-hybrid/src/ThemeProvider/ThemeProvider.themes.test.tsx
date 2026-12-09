import { act, render } from '@testing-library/react'
import { darkTheme, lightTheme } from '@gild-ui/core/theme'
import { platform } from '../../test/platform'
import { probe } from '../../test/probe'
import { BaseView } from '../base'
import { at, when, whenScheme } from '../engine/styleEngine'
import { styled } from '../style/styled'
import { useSwitchTheme } from '../useSwitchTheme'
import { useTheme } from '../useTheme'
import { ThemeProvider } from '.'

const themes = { light: lightTheme, dark: darkTheme }

// A box whose look follows the name the nearest switch shows, and its colour scheme.
const Box = styled(BaseView)({
  opacity: 1,
  ...at(when('dark'), { opacity: 0.5 }),
  ...at(whenScheme('dark'), { paddingTop: 2 }),
})

const theme = probe(useTheme)
const switched = probe(() => useSwitchTheme<typeof themes>())

afterEach(() => {
  globalThis.localStorage?.clear()
  globalThis.document?.documentElement.removeAttribute('data-theme')
})

describe('ThemeProvider given themes', () => {
  it('shows the default, and switches the page with useSwitchTheme', () => {
    render(
      <ThemeProvider themes={themes} defaultTheme="light">
        <Box data-testid="box" />
        <theme.Probe />
        <switched.Probe />
      </ThemeProvider>
    )
    expect(theme.last()?.name).toBe('light')
    expect(platform.painted('box')).toMatchObject({ opacity: 1 })

    act(() => switched.last()![1]('dark'))

    expect(switched.last()![0]).toBe('dark')
    expect(theme.last()?.name).toBe('dark')
    expect(platform.painted('box')).toMatchObject({ opacity: 0.5, paddingTop: 2 })
  })

  it('merges defaults into each theme, and gives each name the colour scheme of its theme', () => {
    render(
      <ThemeProvider
        themes={{ day: lightTheme, night: darkTheme }}
        defaultTheme="night"
        theme="night"
        defaults={{ size: 'sm' }}
      >
        <Box data-testid="box" />
        <theme.Probe />
      </ThemeProvider>
    )
    expect(theme.last()?.defaults?.size).toBe('sm')
    expect(platform.painted('box')).toMatchObject({ paddingTop: 2 })
  })

  it('gives useSwitchTheme the name a controlled provider shows, and follows the prop', () => {
    const app = (shown: 'light' | 'dark') => (
      <ThemeProvider themes={themes} defaultTheme="light" theme={shown}>
        <Box data-testid="box" />
        <theme.Probe />
        <switched.Probe />
      </ThemeProvider>
    )
    const { rerender } = render(app('dark'))
    expect(switched.last()![0]).toBe('dark')
    expect(theme.last()?.name).toBe('dark')

    rerender(app('light'))

    expect(switched.last()![0]).toBe('light')
    expect(theme.last()?.name).toBe('light')
    expect(platform.painted('box')).toMatchObject({ opacity: 1 })
  })

  it('warns, in development, about a theme of the set that lacks a colour', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { primary: _primary, ...palette } = darkTheme.palette
    render(
      <ThemeProvider
        themes={{
          light: lightTheme,
          dark: { ...darkTheme, name: 'set-no-primary', palette } as never,
        }}
        defaultTheme="light"
      >
        x
      </ThemeProvider>
    )
    expect(warn.mock.calls.flat()).toContainEqual(
      expect.stringContaining('The theme "set-no-primary" has no palette.primary')
    )
    warn.mockRestore()
  })
})
