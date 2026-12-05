import { defineComponent, h, nextTick, ref } from 'vue'
import { mount } from '@vue/test-utils'
import { baseTheme, createTheme } from '@gild-ui/core/theme'
import { useTheme } from '../useTheme'
import { mountComponent, rulesOf } from '../testing/css'
import { Button } from '../Button'
import { ThemeProvider, type ThemeProviderProps } from './ThemeProvider'

const light = createTheme(baseTheme, { name: 'light' })

/** The name of the theme a component below a provider reads. */
const Name = defineComponent(() => {
  const theme = useTheme()
  return () => h('output', theme.value.name)
})

const nameUnder = (props: ThemeProviderProps) =>
  mount({ render: () => h(ThemeProvider, props, () => h(Name)) })
    .find('output')
    .text()

describe('ThemeProvider', () => {
  it('provides the theme it is given', () => {
    expect(nameUnder({ theme: light })).toBe('light')
  })

  it('provides the built-in base theme by default', () => {
    expect(nameUnder({})).toBe(baseTheme.name)
  })

  it('renders its content and no element of its own', () => {
    const wrapper = mount({
      render: () => h(ThemeProvider, { theme: light }, () => h('p', 'content')),
    })
    expect(wrapper.html()).toBe('<p>content</p>')
  })

  it('switches the theme it provides', async () => {
    const theme = ref(light)
    const wrapper = mount({ render: () => h(ThemeProvider, { theme: theme.value }, () => h(Name)) })
    expect(wrapper.text()).toBe('light')
    theme.value = createTheme(baseTheme, { name: 'dark' })
    await nextTick()
    expect(wrapper.text()).toBe('dark')
  })

  it('renders a wrapper with its attributes when it is nested', () => {
    const wrapper = mount({
      render: () =>
        h(ThemeProvider, { theme: light }, () =>
          h(ThemeProvider, { theme: baseTheme, as: 'section', class: 'inner', id: 'x' }, () =>
            h(Name)
          )
        ),
    })
    const section = wrapper.find('section')
    expect(section.classes()).toContain('inner')
    expect(section.attributes('id')).toBe('x')
    expect(section.find('output').text()).toBe(baseTheme.name)
  })

  describe('defaults', () => {
    it('merges the defaults into the theme', () => {
      const rules = (defaults?: object) =>
        rulesOf(
          mount({
            render: () => h(ThemeProvider, { theme: baseTheme, defaults }, () => h(Button)),
          }).find('button').element
        )
      expect(rules({ size: 'lg' })).not.toBe(rules())
      expect(rules({ size: 'lg' })).toBe(rules({ size: 'lg' }))
    })

    it('gives the same theme for defaults of the same content, written again each render', async () => {
      const tick = ref(0)
      const wrapper = mount({
        render: () =>
          h(ThemeProvider, { theme: light, defaults: { size: 'sm' } }, () => [
            tick.value,
            h(Button),
          ]),
      })
      const before = wrapper.find('button').classes()
      tick.value++
      await nextTick()
      expect(wrapper.find('button').classes()).toEqual(before)
    })

    it('makes a theme with no breakpoint helpers whole', () => {
      const bare = { ...baseTheme, breakpoints: { ...baseTheme.breakpoints } }
      expect('up' in bare.breakpoints).toBe(false)
      expect(nameUnder({ theme: bare })).toBe(baseTheme.name)
      expect(rulesOf(mountComponent(Button, {}, {}, bare).find('button').element)).toContain(
        'background-color'
      )
    })
  })
})
