import { act, render } from '@testing-library/react'
import { darkTheme, lightTheme } from '@gild-ui/core/theme'
import { styled, when, whenScheme } from '..'
import { painted } from '#root/vitest.react-native'
import { useSwitchTheme } from '../useSwitchTheme'
import { useTheme } from '../useTheme'
import { View } from '../View'
import { ThemeProvider } from '.'

const themes = { light: lightTheme, dark: darkTheme }

// A box whose look follows the name the nearest switch shows, and its colour scheme.
const Box = styled(View)({
  opacity: 1,
  [when('dark')]: { opacity: 0.5 },
  [whenScheme('dark')]: { borderWidth: 2 },
})

// What each render of the probe read: the chosen name, the theme's name and its default size, and the
// switch.
const seen: { shown: string; setTheme: (name: 'light' | 'dark') => void }[] = []
function Probe() {
  const [name, setTheme] = useSwitchTheme<typeof themes>()
  const theme = useTheme()
  seen.push({ shown: `${name ?? '-'} ${theme.name} ${theme.defaults?.size ?? '-'}`, setTheme })
  return null
}
const last = () => seen.at(-1)!

describe('ThemeProvider given themes', () => {
  it('shows the default by its name while nothing is chosen, and switches the page with useSwitchTheme', () => {
    render(
      <ThemeProvider themes={themes} defaultTheme="light">
        <Box data-testid="box" />
        <Probe />
      </ThemeProvider>
    )
    expect(last().shown).toBe(`light ${lightTheme.name} -`)
    expect(painted('box')).toMatchObject({ opacity: 1 })
    expect(painted('box')).not.toHaveProperty('borderWidth')

    act(() => last().setTheme('dark'))

    expect(last().shown).toBe(`dark ${darkTheme.name} -`)
    expect(painted('box')).toMatchObject({ opacity: 0.5, borderWidth: 2 })
  })

  it("matches whenScheme by the colour scheme of each name's theme, and merges defaults into each", () => {
    render(
      <ThemeProvider
        themes={{ day: lightTheme, night: darkTheme }}
        defaultTheme="night"
        defaults={{ size: 'sm' }}
      >
        <Box data-testid="box" />
        <Probe />
      </ThemeProvider>
    )
    expect(last().shown).toBe(`night ${darkTheme.name} sm`)
    expect(painted('box')).toMatchObject({ opacity: 1, borderWidth: 2 })
  })

  it('gives useSwitchTheme the name a controlled provider shows, and follows the prop', () => {
    const app = (theme: 'light' | 'dark') => (
      <ThemeProvider themes={themes} defaultTheme="light" theme={theme}>
        <Box data-testid="box" />
        <Probe />
      </ThemeProvider>
    )
    const { rerender } = render(app('dark'))
    expect(last().shown).toBe(`dark ${darkTheme.name} -`)

    rerender(app('light'))

    expect(last().shown).toBe(`light ${lightTheme.name} -`)
    expect(painted('box')).toMatchObject({ opacity: 1 })
  })

  it('shows the name it is given, and warns about a theme of the set that lacks a colour', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { primary: _primary, ...palette } = darkTheme.palette
    render(
      <ThemeProvider
        themes={{
          light: lightTheme,
          dark: { ...darkTheme, name: 'set-no-primary', palette } as never,
        }}
        defaultTheme="light"
        theme="dark"
      >
        <Probe />
      </ThemeProvider>
    )
    expect(last().shown).toMatch(/set-no-primary/)
    expect(warn.mock.calls.flat()).toContainEqual(
      expect.stringContaining('The theme "set-no-primary" has no palette.primary')
    )
    warn.mockRestore()
  })
})
