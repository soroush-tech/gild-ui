import { h, nextTick, ref } from 'vue'
import { darkTheme } from '@gild-ui/core/theme'
import { ThemeProvider } from '../ThemeProvider'
import { mountComponent, mountThemed } from '../testing/css'
import { Portal } from './Portal'

const content = (id: string) => () => h('p', { id }, id)
const placed = (id: string) => document.getElementById(id)

describe('Portal', () => {
  it('renders its content into the body, not in place', () => {
    const wrapper = mountComponent(Portal, {}, { default: content('a') })
    // The outermost provider renders no element of its own.
    expect(placed('a')?.parentElement).toBe(document.body)
    expect(wrapper.find('#a').exists()).toBe(false)
  })

  it('renders into a container, or the one a function gives', () => {
    const container = document.body.appendChild(document.createElement('section'))
    mountComponent(Portal, { container }, { default: content('a') })
    mountComponent(Portal, { container: () => container }, { default: content('b') })
    expect(placed('a')?.parentElement).toBe(container)
    expect(placed('b')?.parentElement).toBe(container)
  })

  it('renders into the body when the container is null, or a function gives none', () => {
    mountComponent(Portal, { container: null }, { default: content('a') })
    mountComponent(Portal, { container: () => null }, { default: content('b') })
    expect(placed('a')?.parentElement).toBe(document.body)
    expect(placed('b')?.parentElement).toBe(document.body)
  })

  it('moves its content when the container changes', async () => {
    const container = document.body.appendChild(document.createElement('section'))
    const target = ref<HTMLElement | null>(null)
    mountThemed(() => h(Portal, { container: target.value }, { default: content('a') }))
    expect(placed('a')?.parentElement).toBe(document.body)
    target.value = container
    await nextTick()
    expect(placed('a')?.parentElement).toBe(container)
  })

  it('carries the theme of a nested provider into the container', () => {
    mountThemed(() => h(ThemeProvider, { theme: darkTheme }, () => h(Portal, null, content('a'))))
    // The wrapper of the nested provider, repeated around the content that went to the body.
    expect(placed('a')?.parentElement?.classList).toContain('gild-scope')
  })

  it('takes away its content when it unmounts', () => {
    mountComponent(Portal, {}, { default: content('a') }).unmount()
    expect(placed('a')).toBeNull()
  })

  it('renders nothing without content', () => {
    expect(() => mountComponent(Portal)).not.toThrow()
  })
})
