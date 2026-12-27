import { renderHook } from '@testing-library/react'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import { afterEach, describe, it, expect, vi } from 'vitest'
import type { ReactNode } from 'react'
import { createTheme } from '@gild-ui/core/theme'
import { darkTheme } from '@gild-ui/shared/theme/themes'
import { ThemeProvider } from './ThemeProvider'

// A second theme with a distinct name - proves the theme prop replaces the default.
const light = createTheme(darkTheme, { name: 'light' })

// The warning about an engine that was never configured has its own file.
const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

// What the engine's provider is given, which the engine merges over its base theme: the provider's
// own contract is the object it passes, not what `useTheme` reads back.
const given = vi.hoisted(() => [] as unknown[])
vi.mock('@gild-ui/react-core/styleEngine', async (importOriginal) => {
  const engine = await importOriginal<typeof import('@gild-ui/react-core/styleEngine')>()
  return {
    ...engine,
    ThemeProvider: (props: { theme: unknown; children: ReactNode }) => {
      given.push(props.theme)
      return <engine.ThemeProvider {...(props as object)} />
    },
  }
})

const wrapper = ({ children }: { children: ReactNode }) => <ThemeProvider>{children}</ThemeProvider>

describe('ThemeProvider', () => {
  it('says nothing about configure when the engine was configured', () => {
    renderHook(() => useTheme(), { wrapper })
    expect(warn).not.toHaveBeenCalled()
  })

  it('provides the built-in base theme by default', () => {
    const { result } = renderHook(() => useTheme(), { wrapper })
    expect(result.current).toMatchObject({ name: darkTheme.name })
  })

  it('provides the theme passed via the theme prop', () => {
    const lightWrapper = ({ children }: { children: ReactNode }) => (
      <ThemeProvider theme={light}>{children}</ThemeProvider>
    )
    const { result } = renderHook(() => useTheme(), { wrapper: lightWrapper })
    expect(result.current).toMatchObject({ name: light.name })
  })

  it('accepts a theme extended from the defaults via createTheme', () => {
    const brand = createTheme(darkTheme, { palette: { primary: { main: '#123456' } } })
    const brandWrapper = ({ children }: { children: ReactNode }) => (
      <ThemeProvider theme={brand}>{children}</ThemeProvider>
    )
    const { result } = renderHook(() => useTheme(), { wrapper: brandWrapper })
    expect(result.current.palette.primary.main).toBe('#123456')
    expect(result.current.palette.primary.contrastText).toBe(darkTheme.palette.primary.contrastText)
  })

  it('gives a hand-built theme the breakpoint helpers', () => {
    const handBuilt = { ...darkTheme, breakpoints: { ...darkTheme.breakpoints, sm: '500px' } }
    const handWrapper = ({ children }: { children: ReactNode }) => (
      <ThemeProvider theme={handBuilt as typeof darkTheme}>{children}</ThemeProvider>
    )
    const { result } = renderHook(() => useTheme(), { wrapper: handWrapper })
    expect(result.current.breakpoints.up('sm')).toBe('@media (width >= 500px)')
  })

  describe('defaults prop', () => {
    it('merges component default keys into the provided theme', () => {
      const defaultsWrapper = ({ children }: { children: ReactNode }) => (
        <ThemeProvider defaults={{ size: 'lg', switchVariant: 'inside' }}>{children}</ThemeProvider>
      )
      const { result } = renderHook(() => useTheme(), { wrapper: defaultsWrapper })
      expect(result.current.defaults).toEqual({
        ...darkTheme.defaults,
        size: 'lg',
        switchVariant: 'inside',
      })
      expect(result.current.name).toBe(darkTheme.name)
    })

    it('leaves the theme untouched when omitted', () => {
      const { result } = renderHook(() => useTheme(), { wrapper })
      expect(result.current.defaults).toEqual(darkTheme.defaults)
      expect(result.current).toEqual(darkTheme)
    })
  })
})

describe('ThemeProvider, the theme the engine gets', () => {
  const themeOf = (props: { theme?: Theme; defaults?: { size: 'lg' | 'sm' } }) => {
    renderHook(() => useTheme(), {
      wrapper: ({ children }: { children: ReactNode }) => (
        <ThemeProvider {...props}>{children}</ThemeProvider>
      ),
    })
    return given.at(-1) as Theme
  }

  it('is the same object for the same theme, render after render', () => {
    expect(themeOf({ theme: light })).toBe(themeOf({ theme: light }))
    expect(themeOf({})).toBe(themeOf({}))
  })

  it('gives a theme built by hand its breakpoint helpers', () => {
    // The helpers are not enumerable, so a copy of the breakpoints has none.
    const byHand = { ...darkTheme, breakpoints: { ...darkTheme.breakpoints } } as Theme
    expect('up' in byHand.breakpoints).toBe(false)
    expect(themeOf({ theme: byHand }).breakpoints.up('sm')).toMatch(/^@media/)
  })

  it('is another object for another theme, and the given theme is never changed', () => {
    expect(themeOf({ theme: light })).not.toBe(themeOf({ theme: darkTheme }))
    expect(light.defaults).toEqual(darkTheme.defaults)
  })

  it('is the same object for the same theme and the same defaults contents, an inline literal too', () => {
    expect(themeOf({ theme: light, defaults: { size: 'lg' } })).toBe(
      themeOf({ theme: light, defaults: { size: 'lg' } })
    )
    expect(themeOf({ theme: light, defaults: { size: 'lg' } })).not.toBe(themeOf({ theme: light }))
    expect(themeOf({ theme: light, defaults: { size: 'lg' } })).not.toBe(
      themeOf({ theme: darkTheme, defaults: { size: 'lg' } })
    )
    expect(themeOf({ theme: light, defaults: { size: 'lg' } })).not.toBe(
      themeOf({ theme: light, defaults: { size: 'sm' } })
    )
  })
})

describe('ThemeProvider in development', () => {
  const themeWith = (components: object) => ({ ...darkTheme, components }) as Theme
  const mount = (theme: Theme) =>
    renderHook(() => useTheme(), {
      wrapper: ({ children }: { children: ReactNode }) => (
        <ThemeProvider theme={theme}>{children}</ThemeProvider>
      ),
    })

  afterEach(() => vi.restoreAllMocks())

  it('warns about a theme that lacks a palette colour', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { primary: _primary, ...palette } = darkTheme.palette
    mount({ ...darkTheme, name: 'no-primary', palette } as unknown as Theme)
    expect(warn.mock.calls.flat()).toContainEqual(
      expect.stringContaining('The theme "no-primary" has no palette.primary')
    )
  })

  it('warns once for each distinct problem in the components, naming the path', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const components = {
      Tabs: { styleOverrides: { indicater: {} }, defaultProps: { colour: 'primary' } },
      Buton: {},
    }
    mount(themeWith(components))
    mount(themeWith({ ...components }))
    const messages = warn.mock.calls.map(([message]) => message)
    expect(messages).toHaveLength(3)
    expect(messages).toContain(
      'components.Tabs.styleOverrides.indicater is not a slot of Tabs (root, list, indicator, startContent, endContent, scrollButton, overflowButton, overflowClose)'
    )
    expect(
      messages.some((message) => message.startsWith('components.Tabs.defaultProps.colour'))
    ).toBe(true)
    expect(
      messages.some((message) => message.startsWith('components.Buton is not a component'))
    ).toBe(true)
  })

  it('checks a components object once, however many renders use it', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const theme = themeWith({ Button: { defaultProps: { shape: 'squarish' } } })
    mount(theme)
    mount(theme)
    expect(warn).toHaveBeenCalledTimes(1)
  })

  it('says nothing for correct components, and for a theme with none', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    mount(themeWith({ Button: { defaultProps: { shape: 'pill' } } }))
    mount(darkTheme)
    expect(warn).not.toHaveBeenCalled()
  })

  it('does not check in production', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    vi.stubEnv('NODE_ENV', 'production')
    mount(themeWith({ Nothing: {} }))
    vi.unstubAllEnvs()
    expect(warn).not.toHaveBeenCalled()
  })
})
