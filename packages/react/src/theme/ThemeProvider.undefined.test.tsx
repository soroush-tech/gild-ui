// @vitest-environment node
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createTheme } from '@gild-ui/core/theme'
import { ThemeProvider } from './ThemeProvider'
import { baseTheme } from './themes'

// The app never called `defineThemes`; the case where it did is in `ThemeProvider.test.tsx`.
// The warning is once for each process, so the cases that say nothing come first.
const own = createTheme(baseTheme, { name: 'own' })
const render = (theme?: typeof own) =>
  renderToString(<ThemeProvider theme={theme}>x</ThemeProvider>)
const MESSAGE =
  '[soroush] ThemeProvider was given a theme, but defineThemes was never called: server components render with the built-in theme. Define your themes with defineThemes(...) in your theme module.'

describe('ThemeProvider with themes that were never defined', () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  afterEach(() => {
    vi.unstubAllEnvs()
    warn.mockClear()
  })

  it('says nothing for the built-in theme, or for no theme', () => {
    render(baseTheme)
    render()
    expect(warn).not.toHaveBeenCalled()
  })

  it('says nothing in production', () => {
    vi.stubEnv('NODE_ENV', 'production')
    render(own)
    expect(warn).not.toHaveBeenCalled()
  })

  it('warns once, in development', () => {
    render(own)
    render(own)
    expect(warn.mock.calls).toEqual([[MESSAGE]])
  })
})
