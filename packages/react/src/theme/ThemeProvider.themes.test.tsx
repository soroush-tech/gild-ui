import { act, render, screen } from '@testing-library/react'
import { Profiler, type ReactNode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createTheme, darkTheme, lightTheme } from '@gild-ui/core/theme'
import { ThemeScript as ThemeScriptEntry, themeScript } from '../entries/ThemeScript'
import { styled } from '@gild-ui/react-core/style/styled'
import { ThemeScript, useTheme } from '@gild-ui/react-core/styleEngine'
import { getStyleRules } from '../utils/test/getStyleRules'
import { useSwitchTheme } from './hooks/useSwitchTheme'
import { ThemeProvider } from './ThemeProvider'

const themes = { light: lightTheme, dark: darkTheme }

const Box = styled('div')(({ theme }) => ({ backgroundColor: theme.background.primary }))

function Probe({ id = 'probe' }: { id?: string }) {
  const theme = useTheme()
  const [name, setTheme] = useSwitchTheme<typeof themes>()
  return (
    <button type="button" data-testid={id} onClick={() => setTheme('dark')}>
      {`${name ?? '-'} ${theme.name} ${theme.defaults?.size ?? '-'}`}
    </button>
  )
}

// The selectors of the rules that declare a name of the set, with the colour scheme each declares.
const declared = () =>
  Object.fromEntries(
    getStyleRules()
      .filter((rule): rule is CSSStyleRule => rule instanceof CSSStyleRule)
      .filter((rule) => rule.selectorText.includes(':root[data-theme='))
      .map((rule) => [
        /data-theme="([^"]+)"/.exec(rule.selectorText)![1],
        rule.style.getPropertyValue('color-scheme'),
      ])
  )

let warn: ReturnType<typeof vi.spyOn>
beforeEach(() => {
  warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
})
afterEach(() => {
  warn.mockRestore()
  localStorage.clear()
  document.documentElement.removeAttribute('data-theme')
})

describe('ThemeProvider given themes', () => {
  it('shows the default by its name on a client-only page, declares every name on the page, and switches with useSwitchTheme', () => {
    const rendered = vi.fn()
    render(
      <ThemeProvider themes={themes} defaultTheme="light">
        <Profiler id="box" onRender={rendered}>
          <Box data-testid="box" />
        </Profiler>
        <Probe />
      </ThemeProvider>
    )
    expect(declared()).toMatchObject({ light: 'light', dark: 'dark' })
    expect(screen.getByTestId('probe').textContent).toBe(`light ${lightTheme.name} -`)
    rendered.mockClear()

    act(() => screen.getByTestId('probe').click())

    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(localStorage.getItem('umber-theme')).toBe('dark')
    expect(screen.getByTestId('probe').textContent).toBe(`dark ${darkTheme.name} -`)
    // The page switched through the attribute: the styled box rendered nothing again.
    expect(rendered).not.toHaveBeenCalled()
  })

  it('gives each name the colour scheme of its theme, and takes the ones it is given over them', () => {
    render(
      <ThemeProvider
        themes={{ day: lightTheme, night: darkTheme, dusk: darkTheme }}
        defaultTheme="day"
        colorSchemes={{ dusk: 'light' }}
      >
        <Box />
      </ThemeProvider>
    )
    expect(declared()).toMatchObject({ day: 'light', night: 'dark', dusk: 'light' })
  })

  it('merges defaults into every theme of the set, and shows the name it is given', () => {
    render(
      <ThemeProvider themes={themes} defaultTheme="light" theme="dark" defaults={{ size: 'sm' }}>
        <Probe />
      </ThemeProvider>
    )
    // The name it is given controls it: what the page shows, not a choice of the switch.
    expect(screen.getByTestId('probe').textContent).toMatch(` ${darkTheme.name} sm`)
    expect(document.documentElement.dataset.theme).toBe('dark')
  })

  it('gives useSwitchTheme the name a controlled provider shows, and follows the prop', () => {
    const app = (theme: 'light' | 'dark') => (
      <ThemeProvider themes={themes} defaultTheme="light" theme={theme}>
        <Probe />
      </ThemeProvider>
    )
    const { rerender } = render(app('dark'))
    expect(screen.getByTestId('probe').textContent).toBe(`dark ${darkTheme.name} -`)

    rerender(app('light'))

    expect(screen.getByTestId('probe').textContent).toBe(`light ${lightTheme.name} -`)
    expect(document.documentElement.dataset.theme).toBe('light')
  })

  it('gives the text of the script ThemeScript renders, for the index.html of a client-only page', () => {
    const options = { names: ['light', 'dark'], defaultTheme: 'light' }
    expect(renderToString(<ThemeScriptEntry {...options} />)).toBe(
      `<script>${themeScript(options)}</script>`
    )
    localStorage.setItem('umber-theme', 'dark')
    new Function(themeScript(options))()
    expect(document.documentElement.dataset.theme).toBe('dark')
  })

  it('paints the stored choice of a client-only page from its first frame', async () => {
    localStorage.setItem('umber-theme', 'dark')
    const container = document.body.appendChild(document.createElement('div'))
    // What the page holds at the end of each task: a frame is painted between two tasks at the soonest.
    const frames: string[] = []
    const observer = new MutationObserver(() => {
      frames.push(`${document.documentElement.dataset.theme} ${container.textContent}`)
    })
    observer.observe(document.documentElement, { attributes: true })
    const environment = globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
    environment.IS_REACT_ACT_ENVIRONMENT = false
    let isQueued = false
    function NextTask() {
      // Queued in the render: it runs after the task that commits it.
      if (!isQueued) setImmediate(() => frames.push('next task'))
      isQueued = true
      return null
    }
    const root = createRoot(container)
    root.render(
      <ThemeProvider themes={themes} defaultTheme="light">
        <Probe />
        <NextTask />
      </ThemeProvider>
    )
    await vi.waitFor(() => expect(frames).toContain('next task'))
    observer.disconnect()
    environment.IS_REACT_ACT_ENVIRONMENT = true
    root.unmount()
    container.remove()
    // The commit that first put the page on the screen already showed the stored theme, never the default.
    expect(frames).toEqual([`dark dark ${darkTheme.name} -`, 'next task'])
  })

  it('checks every theme of the set in development', () => {
    const plain = createTheme(lightTheme, { name: 'plain' })
    Reflect.deleteProperty(plain.palette, 'primary')
    render(
      <ThemeProvider
        themes={{ light: lightTheme, dark: { ...darkTheme, components: { Nope: {} } }, plain }}
        defaultTheme="light"
      >
        <Box />
      </ThemeProvider>
    )
    const messages = warn.mock.calls.map(([message]) => String(message))
    expect(messages.some((message) => message.includes('Nope'))).toBe(true)
    expect(messages.some((message) => message.includes('"plain" has no palette.primary'))).toBe(
      true
    )
  })

  it('warns, in a test run too, about themes that differ in a raw token, which no switch can change', () => {
    // The engine checks this anywhere but production (UmberStyle 0.16.1), so no stubbed NODE_ENV.
    expect(process.env.NODE_ENV).toBe('test')
    const large = createTheme(darkTheme, { typography: { h1: { fontSize: 9 } } })
    render(
      <ThemeProvider themes={{ light: lightTheme, large }} defaultTheme="light">
        <Box />
      </ThemeProvider>
    )
    const messages = warn.mock.calls.map(([message]) => String(message))
    expect(
      messages.some((message) =>
        /differ in a part that is not a variable.*typography/.test(message)
      )
    ).toBe(true)
  })

  it('hydrates on the server render with no mismatch, then reads the name the script applied', async () => {
    const app: ReactNode = (
      <ThemeProvider themes={themes} defaultTheme="light">
        <Probe />
      </ThemeProvider>
    )
    const container = document.body.appendChild(document.createElement('div'))
    container.innerHTML = renderToString(app)
    expect(container.textContent).toBe(`- ${lightTheme.name} -`)
    // What `ThemeScript` does in the head, before the body is painted.
    localStorage.setItem('umber-theme', 'dark')
    const head = document.createElement('div')
    head.innerHTML = renderToString(<ThemeScript names={['light', 'dark']} defaultTheme="light" />)
    new Function(head.querySelector('script')!.textContent!)()
    expect(document.documentElement.dataset.theme).toBe('dark')

    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    await act(async () => {
      hydrateRoot(container, app)
    })
    expect(error).not.toHaveBeenCalled()
    error.mockRestore()
    expect(container.textContent).toBe(`dark ${darkTheme.name} -`)
    container.remove()
  })
})
