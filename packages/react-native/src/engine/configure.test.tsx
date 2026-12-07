import { render } from '@testing-library/react'
import { resetForTests } from '@umber-style/react-native/testing'
import { dir, keep, rtl } from '@umber-style/rtl'
import { darkTheme, createTheme } from '@gild-ui/core/theme'
import { useTheme } from '../useTheme'
import { ThemeProvider } from '../ThemeProvider'
import { Typography } from '../Typography'
import { Direction } from '../Direction'
import { hostsOf, painted } from '../../vitest.react-native'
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

  it('takes the built-in theme without a `serverTheme`', () => {
    configure()
    render(<Probe />)
    expect(seen[0].palette.primary.main).toBe(darkTheme.palette.primary.main)
  })

  it('has the values of its theme as numbers, the letter spacings too', () => {
    configure()
    render(<Probe />)
    expect(seen[0].space[2]).toBe(16)
    expect(seen[0].letterSpacings.normal).toBe(0)
  })

  it('accepts the options of the web and ignores them', () => {
    expect(() => configure({ serverTheme: darkTheme, cache: {} as never })).not.toThrow()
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
