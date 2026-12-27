import { act } from '@testing-library/react'
import type { ReactNode } from 'react'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { resetForTests } from '@umber-style/react/testing'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { darkTheme, createTheme } from '@gild-ui/core/theme'
import { configure } from '../engine/configure'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import { ThemeProvider } from './ThemeProvider'

// The server renders the page with the default theme, the `serverTheme` the app gave `configure`; the browser
// hydrates on that HTML, then the outermost provider renders the theme it was given. `fontSize` is
// a raw token: it is the value a component reads in JavaScript, not a variable the page's theme can
// change after the fact.
const raw = (fontSize: number) =>
  createTheme(darkTheme, { typography: { h1: { fontSize } } }) as typeof darkTheme
const light = raw(1)
const dark = raw(2)
beforeAll(() => {
  resetForTests()
  configure({ serverTheme: light })
})

function Probe() {
  const theme = useTheme()
  return <b>{theme.typography.h1.fontSize}</b>
}

describe('the outermost ThemeProvider, on a server render and at hydration', () => {
  let error: ReturnType<typeof vi.spyOn>
  let container: HTMLElement
  beforeEach(() => {
    error = vi.spyOn(console, 'error').mockImplementation(() => {})
    container = document.body.appendChild(document.createElement('div'))
  })
  afterEach(() => {
    error.mockRestore()
    container.remove()
  })

  const hydrate = async (app: ReactNode) => {
    container.innerHTML = renderToString(app)
    const served = container.textContent
    await act(async () => {
      hydrateRoot(container, app)
    })
    return served
  }

  it('sends the default theme, hydrates on it with no mismatch, then shows the theme it was given', async () => {
    const served = await hydrate(
      <ThemeProvider theme={dark}>
        <Probe />
      </ThemeProvider>
    )
    expect(served).toBe('1')
    expect(error).not.toHaveBeenCalled()
    expect(container.textContent).toBe('2')
  })

  it('renders one way when it is given the default theme', async () => {
    const served = await hydrate(
      <ThemeProvider theme={light}>
        <Probe />
      </ThemeProvider>
    )
    expect(served).toBe('1')
    expect(error).not.toHaveBeenCalled()
    expect(container.textContent).toBe('1')
  })

  it('leaves a provider inside another one with its own theme, on the server and after', async () => {
    const served = await hydrate(
      <ThemeProvider theme={light}>
        <ThemeProvider theme={dark}>
          <Probe />
        </ThemeProvider>
      </ThemeProvider>
    )
    expect(served).toBe('2')
    expect(error).not.toHaveBeenCalled()
    expect(container.textContent).toBe('2')
  })
})
