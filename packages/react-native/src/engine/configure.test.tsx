import { render } from '@testing-library/react'
import { View } from 'react-native'
import { styled } from '..'
import { resetForTests } from '@umber-style/react-native/testing'
import { dir, keep, rtl } from '@umber-style/rtl'
import { darkTheme, createTheme } from '@gild-ui/core/theme'
import { useTheme } from '../useTheme'
import { ThemeProvider } from '../ThemeProvider'
import { Typography } from '../Typography'
import { Direction } from '../Direction'
import { hostsOf, painted } from '#root/vitest.react-native'
import * as engine from '.'

const { configure } = engine

const seen: ReturnType<typeof useTheme>[] = []
function Probe() {
  seen.push(useTheme())
  return null
}

beforeEach(() => {
  resetForTests()
  seen.length = 0
})

describe('configure', () => {
  it('gives anything with no provider the theme it was given', () => {
    const brand = createTheme(darkTheme, { palette: { primary: { main: '#112233' } } })
    configure({ serverTheme: brand })
    render(<Probe />)
    expect(seen[0].palette.primary.main).toBe('#112233')
  })

  it('says nothing in development when it is given a `serverTheme`', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    configure({ serverTheme: darkTheme })
    render(<Probe />)
    expect(warn).not.toHaveBeenCalled()
    expect(error).not.toHaveBeenCalled()
    warn.mockRestore()
    error.mockRestore()
  })

  it('has every length the theme writes with px() and rem() as a number', () => {
    configure()
    render(<Probe />)
    const [theme] = seen
    expect([theme.radii.sq, theme.radii.md, theme.borderWidths.none]).toEqual([0, 8, 0])
    expect([theme.fontSizes[1], theme.icon.md, theme.avatar.md, theme.blur]).toEqual([
      14, 20, 40, 12,
    ])
    expect([theme.breakpoints.sm, theme.layout.xs?.panels?.start?.width]).toEqual([600, 280])
  })

  it('gives the binding the input memo: the second element with the same props calls no style function with it on', () => {
    const callsWith = (hasInputMemo?: boolean) => {
      resetForTests()
      configure({ hasInputMemo })
      // In development the memo never answers (it only checks the functions): a production build.
      vi.stubEnv('NODE_ENV', 'production')
      const style = vi.fn(({ tone }: { tone: string }) => ({ color: tone }))
      const Box = styled(View)<{ tone: string }>(style)
      render(
        <>
          <Box tone="red" />
          <Box tone="red" />
        </>
      )
      vi.unstubAllEnvs()
      return style.mock.calls.length
    }
    // The second element, with the props of the first, calls none of them with the memo on.
    expect(callsWith(false) - callsWith(true)).toBe(1)
    expect(callsWith()).toBe(callsWith(false))
  })

  it('takes the built-in theme without a `serverTheme`', () => {
    configure()
    render(<Probe />)
    expect(seen[0].palette.primary.main).toBe(darkTheme.palette.primary.main)
  })

  it('has the lengths of its theme as numbers, and a letter spacing in em as its text', () => {
    configure()
    render(<Probe />)
    expect(seen[0].space[2]).toBe(16)
    expect(seen[0].letterSpacings.normal).toBe('0em')
  })

  it('gives a component with no provider above it the theme it was given', () => {
    configure({ serverTheme: createTheme(darkTheme, { text: { initial: '#123456' } }) })
    render(<Typography data-testid="text">text</Typography>)
    expect(painted('text')).toMatchObject({ color: '#123456' })
  })

  it('passes the motion driver to the binding, which binds it once it styles', () => {
    const motion = {
      translate: vi.fn(),
      reduce: vi.fn((style: object) => style),
      wrap: vi.fn((component: unknown) => component),
      useValue: vi.fn(),
      isValue: vi.fn(() => false),
    }
    const animated = { bind: vi.fn(() => motion) }
    configure({ animated: animated as never })
    render(<Typography data-testid="text">text</Typography>)
    expect(animated.bind).toHaveBeenCalledWith(expect.objectContaining({ remBase: 16 }))
  })

  it('accepts the options of the web and ignores them', () => {
    expect(() =>
      configure({
        serverTheme: darkTheme,
        cache: {} as never,
        hasStyleMemo: false,
        hasServerStyleElements: false,
      })
    ).not.toThrow()
  })
})

describe('right to left', () => {
  const inDirection = (dir: 'ltr' | 'rtl') =>
    render(
      <ThemeProvider theme={darkTheme}>
        <Direction dir={dir}>
          <Typography data-testid="text" textAlign="left">
            text
          </Typography>
        </Direction>
      </ThemeProvider>
    )

  it('re-exports the plugin that mirrors the app, and the value of each direction', () => {
    expect([engine.rtl, engine.dir]).toEqual([rtl, dir])
    expect(engine.keep).toBe(keep)
  })

  it('takes the plugins of the app: rtl() flips what the platform does not mirror', () => {
    configure({ plugins: [rtl()] })
    inDirection('rtl')
    expect(painted('text')).toMatchObject({ textAlign: 'right' })
  })

  it('leaves the style as it is under the other direction, and with no plugin', () => {
    configure({ plugins: [rtl()] })
    inDirection('ltr')
    expect(painted('text')).toMatchObject({ textAlign: 'left' })
    resetForTests()
    configure()
    inDirection('rtl')
    expect(painted('text')).toMatchObject({ textAlign: 'left' })
  })

  it('sets the direction of the platform view under Direction', () => {
    configure()
    inDirection('rtl')
    expect(painted(hostsOf('View')[0])).toMatchObject({ direction: 'rtl' })
  })
})
