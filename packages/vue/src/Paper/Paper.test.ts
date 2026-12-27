import { h } from 'vue'
import { createTheme, darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { mountComponent, rulesOf } from '../testing/css'
import { Paper } from './Paper'

describe('Paper', () => {
  it('is a flex column with the background, corners, padding and shadow of a surface', () => {
    const wrapper = mountComponent(Paper, {}, { default: () => 'content' })
    const div = wrapper.find('div')
    expect(div.text()).toBe('content')
    const rules = rulesOf(div.element)
    expect(rules).toContain('display:flex')
    expect(rules).toContain('flex-direction:column')
    expect(rules).toContain('background-color:var(--gild-background-paper)')
    expect(rules).toContain('border-radius:var(--gild-radii-sq)')
    expect(rules).toContain('padding:var(--gild-space-2)')
    expect(rules).toContain('box-shadow:var(--gild-shadows-1)')
  })

  // A surface in a theme other than the page's (a provider inside another one) is read in its own.
  it('sets the text of its theme, with the background of its theme', () => {
    const wrapper = mountComponent(Paper, {}, { default: () => 'content' })
    expect(rulesOf(wrapper.find('div').element)).toContain('color:var(--gild-text-initial)')
  })

  it('takes its elevation, padding, background and corners', () => {
    const rules = rulesOf(
      mountComponent(Paper, { elevation: 0, p: 4, bg: 'default', borderRadius: 'md' }).find('div')
        .element
    )
    expect(rules).toContain('box-shadow:var(--gild-shadows-0)')
    expect(rules).toContain('padding:var(--gild-space-4)')
    expect(rules).toContain('background-color:var(--gild-background-default)')
    expect(rules).toContain('border-radius:var(--gild-radii-md)')
  })

  it('takes the background and corners of the theme defaults', () => {
    const theme = createTheme(darkTheme, {
      defaults: { surfaceBg: 'default', surfaceRadius: 'lg' },
    })
    const rules = rulesOf(mountComponent(Paper, {}, {}, theme).find('div').element)
    expect(rules).toContain('background-color:var(--gild-background-default)')
    expect(rules).toContain('border-radius:var(--gild-radii-lg)')
  })

  it('draws a border of the theme and a transition, and keeps them off the element', () => {
    const div = mountComponent(Paper, {
      borderColor: 'primary',
      borderWidth: 'thin',
      borderStyle: 'dashed',
      transition: 'box-shadow 1s',
    }).find('div')
    const rules = rulesOf(div.element)
    expect(rules).toContain('border-color:var(--gild-border-primary)')
    expect(rules).toContain('border-width:var(--gild-border-widths-thin)')
    expect(rules).toContain('border-style:dashed')
    expect(rules).toContain('transition:box-shadow 1s')
    expect(Object.keys(div.attributes())).toEqual(['class'])
  })

  it('renders as another tag or a component', () => {
    expect(mountComponent(Paper, { as: 'section' }).find('section').exists()).toBe(true)
    const Custom = (_: unknown, { slots }: { slots: { default?: () => unknown } }) =>
      h('article', { class: 'custom' }, slots.default?.() as string)
    expect(
      mountComponent(Paper, { as: Custom }, { default: () => 'text' })
        .find('article.custom')
        .text()
    ).toBe('text')
  })

  it('puts its class, style, attributes and listeners on its element', async () => {
    const onClick = vi.fn()
    const sheet = StyleSheet.create({ own: { color: 'red' } })
    const div = mountComponent(Paper, {
      class: 'a',
      style: sheet.own,
      id: 'p',
      'data-slot': 'on',
      onClick,
    }).find('div')
    expect(div.classes()).toContain('a')
    expect(div.attributes()).toMatchObject({ id: 'p', 'data-slot': 'on' })
    expect(rulesOf(div.element)).toContain('color:red')
    await div.trigger('click')
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('applies theme.components.Paper, over the Flex it is', () => {
    const themes = defineThemes(
      { light: darkTheme },
      {
        Flex: { styleOverrides: { root: { opacity: 0.5 } } },
        Paper: { styleOverrides: { root: { color: 'red' } } },
      }
    )
    const rules = rulesOf(mountComponent(Paper, {}, {}, themes.light).find('div').element)
    expect(rules).toContain('color:red')
    expect(rules).toContain('opacity:0.5')
  })
})
