import { render } from '@testing-library/react'
import { darkTheme, createTheme } from '@gild-ui/core/theme'
import { useTheme } from '../useTheme'
import { ThemeProvider } from '.'

const seen: ReturnType<typeof useTheme>[] = []
function Probe() {
  seen.push(useTheme())
  return null
}
const last = () => seen[seen.length - 1]

afterEach(() => {
  seen.length = 0
})

describe('ThemeProvider', () => {
  it('warns, in development, about a theme that lacks a palette colour', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { primary: _primary, ...palette } = darkTheme.palette
    render(
      <ThemeProvider theme={{ ...darkTheme, name: 'no-primary', palette } as never}>
        <Probe />
      </ThemeProvider>
    )
    expect(warn.mock.calls.flat()).toContainEqual(
      expect.stringContaining('The theme "no-primary" has no palette.primary')
    )
    warn.mockRestore()
  })

  it('gives the real values of the theme, not variables', () => {
    render(
      <ThemeProvider theme={darkTheme}>
        <Probe />
      </ThemeProvider>
    )
    expect(last().palette.primary.main).toBe('#E0E0E0')
    expect(last().space[1]).toBe(8)
    expect(last().radii.md).toBe(8)
    expect(last().fontSizes[2]).toBe(16)
    expect(last().borderWidths.thin).toBe(1)
  })

  it('takes `isRoot` of the web and ignores it: a phone has no class to put on a root', () => {
    const { container } = render(
      <ThemeProvider theme={darkTheme} isRoot>
        <Probe />
      </ThemeProvider>
    )
    expect(last().palette.primary.main).toBe('#E0E0E0')
    expect(container.innerHTML).toBe('')
  })

  it('is the built-in theme without a `theme`', () => {
    render(
      <ThemeProvider>
        <Probe />
      </ThemeProvider>
    )
    expect(last().palette.primary.main).toBe(darkTheme.palette.primary.main)
  })

  it('turns the letter spacings from em to points, and keeps the ones in other units', () => {
    const theme = createTheme(darkTheme, { letterSpacings: { wide: '2px' } })
    render(
      <ThemeProvider theme={theme}>
        <Probe />
      </ThemeProvider>
    )
    expect(last().letterSpacings.tight).toBe(-0.4)
    expect(last().letterSpacings.wider).toBe(1.6)
    expect(last().letterSpacings.wide).toBe(2)
  })

  it('switches theme when the theme changes', () => {
    const brand = createTheme(darkTheme, { palette: { primary: { main: '#112233' } } })
    const { rerender } = render(
      <ThemeProvider theme={darkTheme}>
        <Probe />
      </ThemeProvider>
    )
    rerender(
      <ThemeProvider theme={brand}>
        <Probe />
      </ThemeProvider>
    )
    expect(last().palette.primary.main).toBe('#112233')
  })

  it('lets a nested provider change the theme of its subtree', () => {
    const brand = createTheme(darkTheme, { palette: { primary: { main: '#112233' } } })
    render(
      <ThemeProvider theme={darkTheme}>
        <Probe />
        <ThemeProvider theme={brand}>
          <Probe />
        </ThemeProvider>
      </ThemeProvider>
    )
    expect(seen.map((theme) => theme.palette.primary.main)).toEqual(['#E0E0E0', '#112233'])
  })

  it('merges `defaults` into the theme, and keeps one theme for the same defaults', () => {
    const { rerender } = render(
      <ThemeProvider theme={darkTheme} defaults={{ size: 'sm' }}>
        <Probe />
      </ThemeProvider>
    )
    const first = last()
    expect(first.defaults?.size).toBe('sm')
    // A literal is a new object on every render: the theme stays the same one.
    rerender(
      <ThemeProvider theme={darkTheme} defaults={{ size: 'sm' }}>
        <Probe />
      </ThemeProvider>
    )
    expect(last()).toBe(first)
  })

  it('adds the query helpers to a theme that lacks them', () => {
    const { up: _up, ...breakpoints } = darkTheme.breakpoints
    render(
      // A theme written by hand has none of the helpers.
      // @ts-expect-error the type of a theme has them
      <ThemeProvider theme={{ ...darkTheme, breakpoints }}>
        <Probe />
      </ThemeProvider>
    )
    expect(typeof last().breakpoints.up).toBe('function')
  })
})
