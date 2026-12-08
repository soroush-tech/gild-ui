import { createSSRApp, defineComponent, h, type App } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { darkTheme, lightTheme } from '@gild-ui/core/theme'
import { styled } from '../styled'
import { ThemeScript } from '../ThemeScript'
import { useSwitchTheme } from '../useSwitchTheme'
import { ThemeProvider } from './ThemeProvider'

// What jsdom cannot show: the frames the browser paints. A frame callback runs right before a paint, so
// what it reads is what the frame shows.

const themes = { light: lightTheme, dark: darkTheme }

const Box = styled('div')(({ theme }) => ({
  backgroundColor: theme.background.primary,
  height: '10px',
}))

let renders = 0
const Counted = defineComponent(() => () => {
  renders += 1
  return h(Box, { 'data-testid': 'box' })
})

const Switch = defineComponent(() => {
  const [name, setTheme] = useSwitchTheme<typeof themes>()
  return () =>
    h(
      'button',
      {
        type: 'button',
        'data-testid': 'switch',
        onClick: () => setTheme(name.value === 'dark' ? 'light' : 'dark'),
      },
      name.value ?? '-'
    )
})

const page = () =>
  h(ThemeProvider, { themes, defaultTheme: 'light' }, () => [h(Counted), h(Switch)])

/** `#ffd930` as a computed style writes it: `rgb(255, 217, 48)`. */
const toRgb = (hex: string) => {
  const [red, green, blue] = [1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16))
  return `rgb(${red}, ${green}, ${blue})`
}
const nextFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
const background = () =>
  getComputedStyle(document.querySelector('[data-testid="box"]')!).backgroundColor

let app: App | undefined
const added: Element[] = []
afterEach(() => {
  app?.unmount()
  for (const element of added.splice(0)) element.remove()
  localStorage.clear()
  document.documentElement.removeAttribute('data-theme')
})

describe('ThemeProvider given themes, in a browser', () => {
  it('paints the stored theme from the first frame, hydrates with no mismatch, and switches the page with no flash', async () => {
    const html = await renderToString(createSSRApp({ render: page }))
    const head = await renderToString(
      createSSRApp({
        render: () => h(ThemeScript, { names: ['light', 'dark'], defaultTheme: 'light' }),
      })
    )
    const scriptText = (() => {
      const holder = document.createElement('div')
      holder.innerHTML = head
      return holder.querySelector('script')!.textContent!
    })()
    localStorage.setItem('umber-theme', 'dark')
    const painted: string[] = []
    requestAnimationFrame(() => painted.push(background()))
    const warn = vi.spyOn(console, 'warn')
    const error = vi.spyOn(console, 'error')

    // One task, as a browser parses a served page: the script of the head, the server's body, the
    // hydration. Nothing is painted in between.
    const script = document.createElement('script')
    script.textContent = scriptText
    added.push(document.head.appendChild(script))
    expect(document.documentElement.dataset.theme).toBe('dark')
    const container = document.createElement('div')
    container.innerHTML = html
    added.push(document.body.appendChild(container))
    app = createSSRApp({ render: page })
    app.mount(container)

    await nextFrame()
    expect(painted).toEqual([toRgb(darkTheme.background.primary)])
    expect(warn.mock.calls.flat().join(' ')).not.toMatch(/mismatch/i)
    expect(error).not.toHaveBeenCalled()
    await vi.waitFor(() => expect(container.querySelector('button')!.textContent).toBe('dark'))

    renders = 0
    const switched: string[] = []
    document.querySelector<HTMLElement>('[data-testid="switch"]')!.click()
    requestAnimationFrame(() => switched.push(background()))
    await nextFrame()
    // The first frame after the click is the new theme, and the box rendered nothing again.
    expect(switched).toEqual([toRgb(lightTheme.background.primary)])
    expect(document.documentElement.dataset.theme).toBe('light')
    expect(localStorage.getItem('umber-theme')).toBe('light')
    expect(renders).toBe(0)
  })
})
