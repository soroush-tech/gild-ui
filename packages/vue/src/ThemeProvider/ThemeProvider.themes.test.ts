import { createSSRApp, defineComponent, h, nextTick, ref } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { mount } from '@vue/test-utils'
import { createTheme, darkTheme, lightTheme } from '@gild-ui/core/theme'
import { getStyleCache } from '../engine'
import { styled } from '../styled'
import { ThemeScript, themeScript } from '../ThemeScript'
import { useSwitchTheme } from '../useSwitchTheme'
import { useTheme } from '../useTheme'
import { ThemeProvider, type ThemeSetProviderProps } from './ThemeProvider'

const themes = { light: lightTheme, dark: darkTheme }

const Box = styled('div')(({ theme }) => ({ backgroundColor: theme.background.primary }))

let renders = 0
const Counted = defineComponent(() => () => {
  renders += 1
  return h(Box)
})

/** The chosen name, the theme's name and its default size; a press switches between the two. */
const Probe = defineComponent(() => {
  const theme = useTheme()
  const [name, setTheme] = useSwitchTheme<typeof themes>()
  return () =>
    h(
      'button',
      { onClick: () => setTheme(name.value === 'dark' ? 'light' : 'dark') },
      `${name.value ?? '-'} ${theme.value.name} ${theme.value.defaults?.size ?? '-'}`
    )
})

const mountSet = (props: Record<string, unknown>) =>
  mount({ render: () => h(ThemeProvider, props, () => [h(Counted), h(Probe)]) })

// The rules that declare a name of the set, with the colour scheme each declares.
const declared = () =>
  Object.fromEntries(
    [
      ...getStyleCache()
        .extract()
        .css.matchAll(/:root\[data-theme="([^"]+)"\][^{]*\{([^}]*)\}/g),
    ].map(([, name, body]) => [name, /color-scheme:([a-z]+)/.exec(body)?.[1]])
  )

afterEach(() => {
  localStorage.clear()
  document.documentElement.removeAttribute('data-theme')
})

describe('ThemeProvider given themes', () => {
  it('shows the default by its name on a client-only page, declares every name, and switches with useSwitchTheme', async () => {
    const wrapper = mountSet({ themes, defaultTheme: 'light' })
    await nextTick()
    expect(declared()).toMatchObject({ light: 'light', dark: 'dark' })
    expect(wrapper.find('button').text()).toBe(`light ${lightTheme.name} -`)
    renders = 0

    await wrapper.find('button').trigger('click')

    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(localStorage.getItem('umber-theme')).toBe('dark')
    expect(wrapper.find('button').text()).toBe(`dark ${darkTheme.name} -`)
    // The page switched through the attribute: the styled box rendered nothing again.
    expect(renders).toBe(0)
  })

  it('gives each name the colour scheme of its theme, the ones it is given winning, and merges defaults', async () => {
    const wrapper = mountSet({
      themes: { day: lightTheme, night: darkTheme, dusk: darkTheme },
      defaultTheme: 'day',
      theme: 'night',
      colorSchemes: { dusk: 'light' },
      defaults: { size: 'sm' },
    } satisfies ThemeSetProviderProps<{
      day: typeof lightTheme
      night: typeof darkTheme
      dusk: typeof darkTheme
    }>)
    await nextTick()
    expect(declared()).toMatchObject({ day: 'light', night: 'dark', dusk: 'light' })
    // The name it is given controls it: what the page shows, not a choice of the switch.
    expect(wrapper.find('button').text()).toMatch(` ${darkTheme.name} sm`)
    expect(document.documentElement.dataset.theme).toBe('night')
  })

  it('follows a changed theme prop when controlled, and shows the stored choice when the prop goes', async () => {
    const shown = ref<'light' | 'dark' | undefined>('dark')
    const props = (): Record<string, unknown> => ({
      themes,
      defaultTheme: 'light',
      theme: shown.value,
    })
    const wrapper = mount({ render: () => h(ThemeProvider, props(), () => h(Probe)) })
    await nextTick()
    expect(wrapper.find('button').text()).toBe(`dark ${darkTheme.name} -`)
    expect(document.documentElement.dataset.theme).toBe('dark')

    shown.value = 'light'
    await nextTick()

    // useTheme, the attribute on <html> and useSwitchTheme all show the new name.
    expect(wrapper.find('button').text()).toBe(`light ${lightTheme.name} -`)
    expect(document.documentElement.dataset.theme).toBe('light')

    localStorage.setItem('umber-theme', 'dark')
    shown.value = undefined
    await nextTick()
    await nextTick()

    // With no prop the provider is uncontrolled again: it shows the stored choice.
    expect(wrapper.find('button').text()).toBe(`dark ${darkTheme.name} -`)
    expect(document.documentElement.dataset.theme).toBe('dark')
  })

  it('follows a changed theme prop on the wrapper of a provider with a switchKey', async () => {
    const PanelProbe = defineComponent(() => {
      const theme = useTheme()
      const [name] = useSwitchTheme<typeof themes>('panel')
      return () => h('output', `${name.value ?? '-'} ${theme.value.name}`)
    })
    const shown = ref<'light' | 'dark'>('dark')
    const props = (): Record<string, unknown> => ({
      themes,
      defaultTheme: 'light',
      switchKey: 'panel',
      theme: shown.value,
    })
    const wrapper = mount({
      render: () =>
        h(ThemeProvider, { themes, defaultTheme: 'light' }, () =>
          h(ThemeProvider, props(), () => h(PanelProbe))
        ),
    })
    const panel = () => wrapper.find('output').element.parentElement!
    await nextTick()
    expect(panel().dataset.theme).toBe('dark')
    expect(wrapper.find('output').text()).toBe(`dark ${darkTheme.name}`)

    shown.value = 'light'
    await nextTick()

    expect(panel().dataset.theme).toBe('light')
    expect(wrapper.find('output').text()).toBe(`light ${lightTheme.name}`)
  })

  it('gives the text of the script ThemeScript renders, for the index.html of a client-only page', async () => {
    const options = { names: ['light', 'dark'], defaultTheme: 'light' }
    const head = await renderToString(createSSRApp({ render: () => h(ThemeScript, options) }))
    expect(head).toBe(`<script>${themeScript(options)}</script>`)
  })

  it('restores the stored choice of a client-only mount before the browser can paint', async () => {
    localStorage.setItem('umber-theme', 'dark')
    const wrapper = mount({
      render: () => h(ThemeProvider, { themes, defaultTheme: 'light' }, () => h(Probe)),
    })
    // <html> is written in the mounted hook, and the render again is a microtask: both before a paint.
    expect(document.documentElement.dataset.theme).toBe('dark')
    await nextTick()
    expect(wrapper.find('button').text()).toBe(`dark ${darkTheme.name} -`)
  })

  it('warns, in development, about a theme of the set that lacks a colour', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const plain = createTheme(lightTheme, { name: 'set-no-primary' })
    Reflect.deleteProperty(plain.palette, 'primary')
    mountSet({ themes: { light: lightTheme, plain }, defaultTheme: 'light' })
    expect(warn.mock.calls.flat()).toContainEqual(
      expect.stringContaining('The theme "set-no-primary" has no palette.primary')
    )
    warn.mockRestore()
  })

  it('hydrates on the server render with no mismatch, then reads the name the script applied', async () => {
    const page = () => h(ThemeProvider, { themes, defaultTheme: 'light' }, () => h(Probe))
    const html = await renderToString(createSSRApp({ render: page }))
    expect(html).toContain(`- ${lightTheme.name} -`)
    const head = await renderToString(
      createSSRApp({
        render: () =>
          h(ThemeScript, { names: ['light', 'dark'], defaultTheme: 'light', nonce: 'n' }),
      })
    )
    expect(head).toMatch(/^<script nonce="n">/)
    // What the script does in the head, before the body is painted.
    localStorage.setItem('umber-theme', 'dark')
    const holder = document.createElement('div')
    holder.innerHTML = head
    new Function(holder.querySelector('script')!.textContent!)()
    expect(document.documentElement.dataset.theme).toBe('dark')

    const container = document.body.appendChild(document.createElement('div'))
    container.innerHTML = html
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    createSSRApp({ render: page }).mount(container)
    await nextTick()
    expect(warn.mock.calls.flat().join(' ')).not.toMatch(/mismatch/i)
    expect(error).not.toHaveBeenCalled()
    warn.mockRestore()
    error.mockRestore()
    expect(container.textContent).toBe(`dark ${darkTheme.name} -`)
  })
})
