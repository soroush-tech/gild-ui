import { render } from '@testing-library/react'
import { resetForTests } from '@umber-style/react-hybrid/testing'
import { darkTheme, lightTheme } from '@gild-ui/core/theme'
import { animated as testDriver } from '#root/test/animated'
import { platform } from '#root/test/platform'
import { probe } from '#root/test/probe'
import { animated } from '../animated'
import { Global } from '..'
import { ThemeProvider } from '../ThemeProvider'
import { useTheme } from '../useTheme'
import { BaseView } from '../base'
import { styled } from '../style/styled'
import { configure, globalStyles, rtl } from '.'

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

  it('gives the engine the input memo on both platforms: the second element with the same props calls no style function with it on', () => {
    const callsWith = (hasInputMemo?: boolean) => {
      resetForTests()
      configure({ serverTheme: darkTheme, hasInputMemo })
      // A phone's memo never answers in development (it only checks the functions): a production build.
      vi.stubEnv('NODE_ENV', 'production')
      const style = vi.fn(({ tone }: { tone: string }) => ({ color: tone }))
      const Box = styled(BaseView, { shouldForwardProp: (prop) => prop !== 'tone' })<{
        tone: string
      }>(style)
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

  it('gives what has no provider the theme it was given, with lengths as numbers on a phone', () => {
    const theme = probe(useTheme)
    const { Probe } = theme
    resetForTests()
    configure({ serverTheme: lightTheme })
    render(<Probe />)
    expect(theme.last()?.name).toBe('light')
    // The theme is typed as the web's: a phone's lengths are numbers, and a length in em is its text,
    // which a styled component reads against its font size.
    expect(theme.last()?.letterSpacings.wide).toBe('0.05em')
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
  it('has a motion driver on a phone, and none on the web', () => {
    expect(animated).toBe(platform.select({ web: undefined, native: testDriver }))
  })
})

describe('globalStyles', () => {
  it("is the reset of the page, with the theme's font on html and its colours on the body", () => {
    const styles = globalStyles(darkTheme as never)
    expect(styles.html).toMatchObject({ fontFamily: darkTheme.fonts.body })
    expect(styles.body).toEqual({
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
