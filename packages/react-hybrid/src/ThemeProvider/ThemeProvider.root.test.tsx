// @vitest-environment node
import { resetForTests } from '@umber-style/react-hybrid/testing'
import { darkTheme, lightTheme } from '@gild-ui/core/theme'
import { platform } from '#root/test/platform'
import { themeClass } from '..'
import { configure } from '../engine'
import { useTheme } from '../useTheme'
import { View } from '../View'
import { ThemeProvider } from '.'

// `isRoot`: on the web the app's own element holds the theme (`themeClass(theme)` on `<html>`), and the
// provider renders no element, no class and no rule; without it the outermost provider declares its theme
// on `:root`. A server render of the web shows both. A phone has no class, and takes it and ignores it.
const Name = () => <output>{useTheme().name}</output>

/** The rules of the style elements of `html`. */
const rulesOf = (html: string) =>
  [...html.matchAll(/<style[^>]*>(.*?)<\/style>/g)].map(([, css]) => css).join('')

beforeEach(() => {
  resetForTests()
  configure({ serverTheme: lightTheme })
})

describe('ThemeProvider isRoot', () => {
  it('declares the theme on :root without it, on the web', () => {
    const html = platform.renderToString(
      <ThemeProvider theme={lightTheme}>
        <View p={1}>a</View>
      </ThemeProvider>
    )
    expect(rulesOf(html).includes(':root')).toBe(platform.select({ web: true, native: false }))
  })

  it('declares no root rule with it, and gives the components below the theme', () => {
    const className = themeClass(lightTheme)
    const html = platform.renderToString(
      <ThemeProvider theme={lightTheme} isRoot>
        <View p={1}>a</View>
        <Name />
      </ThemeProvider>
    )
    expect(rulesOf(html)).not.toContain(':root')
    expect(html).toContain('<output>light</output>')
    platform.select({
      web: () => expect(rulesOf(html)).toContain(`.${className.split(' ')[0]}{`),
      native: () => expect(className).toBe(''),
    })()
  })

  it('lets a provider below it render as a nested one', () => {
    const html = platform.renderToString(
      <ThemeProvider theme={lightTheme} isRoot>
        <ThemeProvider theme={darkTheme}>
          <Name />
        </ThemeProvider>
      </ThemeProvider>
    )
    expect(rulesOf(html)).not.toContain(':root')
    expect(html).toMatch(
      platform.select({
        web: /<div class="[^"]+"><output>dark<\/output><\/div>/,
        native: /<output>dark<\/output>/,
      })
    )
  })
})
