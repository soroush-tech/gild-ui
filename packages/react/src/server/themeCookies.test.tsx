// @vitest-environment node
import * as engine from '@umber-style/server/request'
import { resetForTests } from '@umber-style/react/testing'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { darkTheme, lightTheme } from '@gild-ui/core/theme'
import { themeCookie } from '../cookie'
import { configure } from '../engine'
import { themeAttributes } from '../entries/ThemeScript'
import { useSwitchTheme } from '../entries/useSwitchTheme'
import { useTheme } from '../entries/useTheme'
import { ThemeProvider } from '../theme/ThemeProvider'
import { withThemeCookies } from '.'

// A server that renders each request with its `Cookie` header: the plugin of `configure` gives the
// providers the choice of the request, and `themeAttributes` the attributes of `<html>`.
const themes = { light: lightTheme, dark: darkTheme }
const options = { names: ['light', 'dark'], defaultTheme: 'light' }

function Probe() {
  const [name] = useSwitchTheme<typeof themes>()
  return <i>{`${name ?? '-'} ${useTheme().colorScheme}`}</i>
}

const renderPage = (cookieHeader: string | undefined) =>
  withThemeCookies(cookieHeader, () => ({
    attributes: themeAttributes(options),
    html: renderToString(
      <ThemeProvider themes={themes} defaultTheme="light">
        <Probe />
      </ThemeProvider>
    ),
  }))

describe('withThemeCookies', () => {
  it("is the engine's, re-exported as it is", () => {
    expect(withThemeCookies).toBe(engine.withThemeCookies)
  })

  it('renders the theme the cookie holds, and the default with no cookie', () => {
    resetForTests()
    configure({ serverTheme: lightTheme, plugins: [themeCookie()] })

    const chosen = renderPage('umber.umber-theme=dark')
    expect(chosen.attributes['data-theme']).toBe('dark')
    expect(chosen.attributes['data-umber-choices']).toContain('dark')
    expect(chosen.html).toContain('dark dark')

    const none = renderPage(undefined)
    expect(none.attributes).toEqual({ 'data-theme': 'light' })
    expect(none.html).toContain('- light')
  })
})
