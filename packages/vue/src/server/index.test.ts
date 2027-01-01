// @vitest-environment node
import * as engine from '@umber-style/server/request'
import { resetForTests } from '@umber-style/vue/testing'
import { createSSRApp, defineComponent, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { darkTheme, lightTheme } from '@gild-ui/core/theme'
import { themeCookie } from '../cookie'
import { configure } from '../engine'
import { ThemeProvider } from '../ThemeProvider'
import { themeAttributes } from '../ThemeScript'
import { useSwitchTheme } from '../useSwitchTheme'
import { useTheme } from '../useTheme'
import { withThemeCookies } from '.'

// A server that renders each request with its `Cookie` header: the plugin of `configure` gives the
// providers the choice of the request, and `themeAttributes` the attributes of `<html>`.
const themes = { light: lightTheme, dark: darkTheme }
const options = { names: ['light', 'dark'], defaultTheme: 'light' }

const Probe = defineComponent(() => {
  const [name] = useSwitchTheme<typeof themes>()
  const theme = useTheme()
  return () => h('i', `${name.value ?? '-'} ${theme.value.colorScheme}`)
})

const renderPage = (cookieHeader: string | undefined) =>
  withThemeCookies(cookieHeader, async () => ({
    attributes: themeAttributes(options),
    html: await renderToString(
      createSSRApp({
        render: () => h(ThemeProvider, { themes, defaultTheme: 'light' }, () => h(Probe)),
      })
    ),
  }))

describe('withThemeCookies', () => {
  it("is the engine's, re-exported as it is", () => {
    expect(withThemeCookies).toBe(engine.withThemeCookies)
  })

  it('renders the theme the cookie holds, and the default with no cookie', async () => {
    resetForTests()
    configure({ serverTheme: lightTheme, plugins: [themeCookie()] })

    const chosen = await renderPage('umber.umber-theme=dark')
    expect(chosen.attributes['data-theme']).toBe('dark')
    expect(chosen.attributes['data-umber-choices']).toContain('dark')
    expect(chosen.html).toContain('dark dark')

    const none = await renderPage(undefined)
    expect(none.attributes).toEqual({ 'data-theme': 'light' })
    expect(none.html).toContain('- light')
  })
})
