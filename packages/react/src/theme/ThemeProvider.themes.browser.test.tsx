import { act, Profiler } from 'react'
import { hydrateRoot, type Root } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { darkTheme, lightTheme } from '@gild-ui/core/theme'
import { styled } from '@gild-ui/react-core/style/styled'
import { ThemeScript } from '@gild-ui/react-core/styleEngine'
import { toRgb } from '../utils/test/toRgb'
import { useSwitchTheme } from './hooks/useSwitchTheme'
import { ThemeProvider } from './ThemeProvider'

// What jsdom cannot show: the frames the browser paints. A frame callback runs right before a paint, so
// what it reads is what the frame shows.

const themes = { light: lightTheme, dark: darkTheme }

const Box = styled('div')(({ theme }) => ({
  backgroundColor: theme.background.primary,
  height: '10px',
}))

function Switch() {
  const [name, setTheme] = useSwitchTheme<typeof themes>()
  return (
    <button
      type="button"
      data-testid="switch"
      onClick={() => setTheme(name === 'dark' ? 'light' : 'dark')}
    >
      {name ?? '-'}
    </button>
  )
}

const nextFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
const background = () =>
  getComputedStyle(document.querySelector('[data-testid="box"]')!).backgroundColor

let root: Root | undefined
const added: Element[] = []
afterEach(() => {
  act(() => root?.unmount())
  for (const element of added.splice(0)) element.remove()
  localStorage.clear()
  document.documentElement.removeAttribute('data-theme')
})

describe('ThemeProvider given themes, in a browser', () => {
  it('paints the stored theme from the first frame, hydrates with no mismatch, and switches the page with no flash', async () => {
    const rendered = vi.fn()
    const app = (
      <ThemeProvider themes={themes} defaultTheme="light">
        <Profiler id="box" onRender={rendered}>
          <Box data-testid="box" />
        </Profiler>
        <Switch />
      </ThemeProvider>
    )
    const html = renderToString(app)
    const scriptText = (() => {
      const head = document.createElement('div')
      head.innerHTML = renderToString(
        <ThemeScript names={['light', 'dark']} defaultTheme="light" />
      )
      return head.querySelector('script')!.textContent!
    })()
    localStorage.setItem('umber-theme', 'dark')
    const painted: string[] = []
    requestAnimationFrame(() => painted.push(background()))
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})

    // One task, as a browser parses a served page: the script of the head, the server's body, the
    // hydration. Nothing is painted in between.
    const script = document.createElement('script')
    script.textContent = scriptText
    added.push(document.head.appendChild(script))
    expect(document.documentElement.dataset.theme).toBe('dark')
    const container = document.createElement('div')
    container.innerHTML = html
    added.push(document.body.appendChild(container))
    ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
    act(() => {
      root = hydrateRoot(container, app)
    })
    ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = false

    await nextFrame()
    expect(painted).toEqual([toRgb(darkTheme.background.primary)])
    expect(error).not.toHaveBeenCalled()
    error.mockRestore()
    await vi.waitFor(() => expect(container.textContent).toBe('dark'))

    rendered.mockClear()
    const switched: string[] = []
    document.querySelector<HTMLElement>('[data-testid="switch"]')!.click()
    requestAnimationFrame(() => switched.push(background()))
    await nextFrame()
    // The first frame after the click is the new theme, and the box rendered nothing again.
    expect(switched).toEqual([toRgb(lightTheme.background.primary)])
    expect(document.documentElement.dataset.theme).toBe('light')
    expect(localStorage.getItem('umber-theme')).toBe('light')
    expect(rendered).not.toHaveBeenCalled()
  })
})
