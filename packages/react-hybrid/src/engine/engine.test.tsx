import { render } from '@testing-library/react'
import { resetForTests } from 'umber-style/testing'
import { darkTheme, lightTheme } from '@gild-ui/core/theme'
import { animated as testDriver } from '../../test/animated'
import { platform } from '../../test/platform'
import { probe } from '../../test/probe'
import { animated } from '../animated'
import { Global } from '..'
import { ThemeProvider } from '../ThemeProvider'
import { useTheme } from '../useTheme'
import { configure, globalStyles, rtl } from '.'
import { platformTheme } from './platformTheme'

describe('configure', () => {
  it('takes no options while the app registers no themes', () => {
    resetForTests()
    expect(() => configure()).not.toThrow()
  })

  it('takes the right-to-left plugin and the motion driver, on both platforms', () => {
    resetForTests()
    expect(() => configure({ serverTheme: darkTheme, plugins: [rtl()], animated })).not.toThrow()
  })

  it('refuses a cache that Gild UI did not make on the web; a phone has none', () => {
    resetForTests()
    const withCache = () => configure({ serverTheme: darkTheme, cache: { key: 'other' } as never })
    platform.select({
      web: () => expect(withCache).toThrow(/"gild"/),
      native: () => expect(withCache).not.toThrow(),
    })()
  })

  it('gives what has no provider the theme it was given, with lengths as numbers on a phone', () => {
    const theme = probe(useTheme)
    const { Probe } = theme
    resetForTests()
    configure({ serverTheme: lightTheme })
    render(<Probe />)
    expect(theme.last()?.name).toBe('light')
    // The theme is typed as the web's: a phone's lengths are numbers.
    expect(theme.last()?.letterSpacings.wide).toBe(
      platform.select<unknown>({ web: '0.05em', native: 0.8 })
    )
    expect(theme.last()?.space[2]).toBe(platform.select<unknown>({ web: '16px', native: 16 }))
  })
})

describe('the served theme', () => {
  const theme = probe(() => useTheme().name)
  const { Probe } = theme

  it('is the theme given to configure while the web serves the page; a phone renders its own', () => {
    platform.renderToString(
      <ThemeProvider theme={lightTheme}>
        <Probe />
      </ThemeProvider>
    )
    expect(theme.last()).toBe(platform.select({ web: 'dark', native: 'light' }))
  })

  it('is never the theme of a provider inside another', () => {
    platform.renderToString(
      <ThemeProvider theme={lightTheme}>
        <ThemeProvider theme={lightTheme}>
          <Probe />
        </ThemeProvider>
      </ThemeProvider>
    )
    expect(theme.last()).toBe('light')
  })
})

describe('the platform', () => {
  it('reads a letter spacing in points on a phone', () => {
    expect(platformTheme(darkTheme).letterSpacings.wide).toBe(
      platform.select({ web: '0.05em', native: '0.8px' })
    )
  })

  it('has a motion driver on a phone, and none on the web', () => {
    expect(animated).toBe(platform.select({ web: undefined, native: testDriver }))
  })
})

describe('globalStyles', () => {
  it("is the reset of the page, with the theme's colours on the body", () => {
    expect(globalStyles(darkTheme as never).body).toEqual({
      background: darkTheme.background.primary,
      color: darkTheme.text.initial,
    })
  })

  it('is written by Global on the web, which renders nothing on a phone', () => {
    const { container } = render(
      <ThemeProvider theme={darkTheme}>
        <Global styles={globalStyles} />
      </ThemeProvider>
    )
    expect(container.textContent).toBe('')
  })
})
