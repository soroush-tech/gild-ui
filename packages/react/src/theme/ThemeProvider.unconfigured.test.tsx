// @vitest-environment node
import { resetForTests } from '@umber-style/react/testing'
import { renderToString } from 'react-dom/server'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { darkTheme } from '@gild-ui/core/theme'
import { ThemeProvider } from './ThemeProvider'

// An app that never called `configure`: the engine is reset, and nothing here configures it. The
// warning is once, so the case that says nothing comes first.
const MESSAGE =
  '[gild-ui] configure(...) was never called: call it once, in the setup module of your app, with your default theme (configure({ serverTheme: themes.light })).'
const render = () => renderToString(<ThemeProvider theme={darkTheme}>x</ThemeProvider>)

describe('ThemeProvider when configure was never called', () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  beforeAll(() => resetForTests())
  afterEach(() => {
    vi.unstubAllEnvs()
    warn.mockClear()
  })

  it('says nothing in production', () => {
    vi.stubEnv('NODE_ENV', 'production')
    render()
    expect(warn).not.toHaveBeenCalled()
  })

  it('warns once, in development, and still renders', () => {
    expect(render()).toContain('x')
    render()
    expect(warn.mock.calls).toEqual([[MESSAGE]])
  })
})
