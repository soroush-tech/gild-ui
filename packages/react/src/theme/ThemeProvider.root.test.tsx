// @vitest-environment node
import { renderToString } from 'react-dom/server'
import { resetForTests } from '@umber-style/react/testing'
import { beforeEach, describe, expect, it } from 'vitest'
import { createTheme, darkTheme, lightTheme } from '@gild-ui/core/theme'
import { configure } from '../engine/configure'
import { themeClass, useTheme } from '@gild-ui/react-core/styleEngine'
import { styled } from '@gild-ui/react-core/style/styled'
import { ThemeProvider } from './ThemeProvider'

// `isRoot`: the app's own element holds the theme (`themeClass(theme)` on `<html>`), and the provider
// renders no element, no class and no rule. Without it the outermost provider declares its theme on
// `:root`. A server render shows both: the root rules go out in the style elements of the page.
const light = createTheme(lightTheme, {})
const Badge = styled('span')(({ theme }) => ({ color: theme.palette.primary.main }))
const Name = () => <output>{useTheme().name}</output>

/** The rules of the style elements of `html`. */
const rulesOf = (html: string) =>
  [...html.matchAll(/<style[^>]*>(.*?)<\/style>/g)].map(([, css]) => css).join('')

beforeEach(() => {
  resetForTests()
  configure({ serverTheme: light })
})

describe('ThemeProvider isRoot, on a server render', () => {
  it('declares the theme on :root without it', () => {
    const html = renderToString(
      <ThemeProvider theme={light}>
        <Badge>a</Badge>
      </ThemeProvider>
    )
    expect(rulesOf(html)).toContain(':root')
  })

  it('declares no root rule with it, renders no element, and sends the rule of the class the app put', () => {
    const className = themeClass(light)
    const html = renderToString(
      <main className={className}>
        <ThemeProvider theme={light} isRoot>
          <Badge>a</Badge>
          <Name />
        </ThemeProvider>
      </main>
    )
    const rules = rulesOf(html)
    expect(rules).not.toContain(':root')
    // The class of the theme comes first, then the markers of a theme's boundary.
    expect(rules).toContain(`.${className.split(' ')[0]}{--gild-name:light;`)
    expect(html).toContain(`<output>${light.name}</output>`)
    expect(html).toMatch(new RegExp(`<main class="${className}">(<style[^>]*>.*?</style>)*<span `))
  })

  it('lets a provider below it render as a nested one, in a wrapper of its own', () => {
    const html = renderToString(
      <ThemeProvider theme={light} isRoot>
        <ThemeProvider theme={darkTheme}>
          <Name />
        </ThemeProvider>
      </ThemeProvider>
    )
    expect(rulesOf(html)).not.toContain(':root')
    expect(html).toMatch(/<div class="[^"]+"><output>dark<\/output><\/div>/)
  })
})
