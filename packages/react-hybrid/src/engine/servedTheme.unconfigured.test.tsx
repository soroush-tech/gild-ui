// @vitest-environment node
import { resetForTests } from '@umber-style/react-hybrid/testing'
import { darkTheme } from '@gild-ui/core/theme'
import { platform } from '#root/test/platform'
import { ThemeProvider } from '../ThemeProvider'
import { configure } from '.'

// An app that never called `configure`: the engine is reset, and nothing here configures it, until the
// last case. The warning is once, so the case that says nothing comes first.
const MESSAGE =
  '[gild-ui] configure(...) was never called: call it once, in the setup module of your app, with your default theme (configure({ serverTheme: themes.light })).'
const renderServed = () =>
  platform.renderToString(<ThemeProvider theme={darkTheme}>x</ThemeProvider>)

describe('ThemeProvider when configure was never called', () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  beforeEach(() => resetForTests())
  afterEach(() => {
    vi.unstubAllEnvs()
    warn.mockClear()
  })

  it('says nothing in production', () => {
    vi.stubEnv('NODE_ENV', 'production')
    renderServed()
    expect(warn).not.toHaveBeenCalled()
  })

  it('warns once on the web, in development, and still renders', () => {
    expect(renderServed()).toContain('x')
    renderServed()
    expect(warn.mock.calls).toEqual(platform.select({ web: [[MESSAGE]], native: [] }))
  })

  it('says nothing once configure has given the engine a theme', async () => {
    configure({ serverTheme: darkTheme })
    vi.resetModules()
    const { warnIfUnconfigured } = await import('./servedTheme')
    warnIfUnconfigured()
    expect(warn).not.toHaveBeenCalled()
  })
})
