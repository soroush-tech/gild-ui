// @vitest-environment node
import { createSSRApp, defineComponent, h, type VNodeChild } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { darkTheme, lightTheme } from '@gild-ui/core/theme'
import { extractPageStyles, getStyleCache } from '../engine'
import { themeClass } from '..'
import { useTheme } from '../useTheme'
import { View } from '../View'
import { ThemeProvider } from './ThemeProvider'

// `isRoot`: the app's own element holds the theme (`themeClass(theme)` on `<html>`), and the provider
// renders no element, no class and no rule. Without it the outermost provider declares its theme on
// `:root`. A server render shows both, in the CSS of the page it was rendered with.
const Name = defineComponent(() => {
  const theme = useTheme()
  return () => h(View, { p: 1 }, () => theme.value.name)
})

/** The markup of a page and the CSS of its classes and root themes. */
const page = async (render: () => VNodeChild) => {
  const context = {}
  const html = await renderToString(createSSRApp({ render }), context)
  return { html, css: extractPageStyles(getStyleCache(), html, { context }).css }
}

describe('ThemeProvider isRoot', () => {
  it('declares the theme on :root without it', async () => {
    const { css } = await page(() => h(ThemeProvider, { theme: lightTheme }, () => h(Name)))
    expect(css).toContain(':where(:root){--gild-space-1:')
  })

  it('declares no root rule with it, renders no element, and the class the app put holds the theme', async () => {
    const className = themeClass(lightTheme)
    const { html, css } = await page(() =>
      h('main', { class: className }, [
        h(ThemeProvider, { theme: lightTheme, isRoot: true }, () => h(Name)),
      ])
    )
    // The content sits in the app's element: the provider has none of its own.
    expect(html).toMatch(new RegExp(`^<main class="${className}"><!--\\[--><div class="gild-View-`))
    expect(css).not.toContain(':root')
    // The class of the theme comes first, then the markers of a theme's boundary.
    expect(css).toContain(`.${className.split(' ')[0]}{--gild-space-1:`)
  })

  it('lets a provider below it render as a nested one, in a wrapper of its own', async () => {
    const { html, css } = await page(() =>
      h(ThemeProvider, { theme: lightTheme, isRoot: true }, () =>
        h(ThemeProvider, { theme: darkTheme }, () => h(Name))
      )
    )
    expect(css).not.toContain(':root')
    expect(html).toMatch(
      /^<!--\[--><div class="gild-theme-[^"]+"><div class="gild-View-[^"]+">dark<\/div><\/div>/
    )
  })
})
