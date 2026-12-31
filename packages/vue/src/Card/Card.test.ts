import { h } from 'vue'
import { createTheme, darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet, type ThemeComponents } from '..'
import { getStyleCache } from '../engine'
import { mountComponent, rulesOf } from '../testing/css'
import { Card } from './Card'

// The rules of an element's classes, with their states and pseudo-elements.
const allRules = (element: Element) => {
  const { css } = getStyleCache().extract()
  return Array.from(element.classList)
    .flatMap((name) => css.match(new RegExp(String.raw`\.${name}[^{]*\{[^}]*\}`, 'g')) ?? [])
    .join('')
}

const surfaceOf = (wrapper: ReturnType<typeof mountComponent>) => wrapper.find('div')

describe('Card', () => {
  it('is a Paper column of its content, in the paper variant', () => {
    const wrapper = mountComponent(Card, {}, { default: () => h('span', 'content') })
    const surface = surfaceOf(wrapper)
    expect(surface.find('span').text()).toBe('content')
    const rules = rulesOf(surface.element)
    expect(rules).toContain('flex-direction:column')
    expect(rules).toContain('background-color:var(--gild-background-paper)')
    expect(rules).toContain('box-shadow:var(--gild-shadows-1)')
    expect(rules).not.toContain('position:relative')
    expect(surface.findAll('p')).toHaveLength(0)
    expect(surface.find('svg').exists()).toBe(false)
    expect(Object.keys(surface.attributes())).toEqual(['class'])
  })

  it('draws its icon, its title as an overline and its caption, before the content', () => {
    const wrapper = mountComponent(
      Card,
      { icon: 'add', title: 'Title', caption: 'Caption' },
      { default: () => h('em', 'content') }
    )
    const [icon, title, caption, content] = surfaceOf(wrapper).element.children
    expect(icon.tagName).toBe('svg')
    expect(rulesOf(icon)).toContain('color:var(--gild-text-primary)')
    expect(title.textContent).toBe('Title')
    const titleRules = rulesOf(title)
    expect(titleRules).toContain('color:var(--gild-text-primary)')
    expect(titleRules).toContain('font-family:var(--gild-fonts-mono)')
    expect(titleRules).toContain('margin-bottom:var(--gild-space-1)')
    expect(caption.textContent).toBe('Caption')
    const captionRules = rulesOf(caption)
    expect(captionRules).toContain('color:var(--gild-text-secondary)')
    expect(captionRules).toContain('margin-bottom:var(--gild-space-5)')
    expect(content.tagName).toBe('EM')
  })

  it('draws a title slot as it is', () => {
    const wrapper = mountComponent(
      Card,
      { title: 'ignored' },
      { title: () => h('h2', { class: 'own' }, 'Heading') }
    )
    const heading = wrapper.find('h2.own')
    expect(heading.text()).toBe('Heading')
    expect(wrapper.text()).not.toContain('ignored')
  })

  it('takes the props of its icon, title and caption over the built-in ones', () => {
    const wrapper = mountComponent(Card, {
      icon: 'add',
      title: 'Title',
      caption: 'Caption',
      iconProps: { color: 'error', size: 'sm' },
      titleProps: { color: 'error', variant: 'h2' },
      captionProps: { color: 'error', class: 'caption' },
    })
    expect(rulesOf(wrapper.find('svg').element)).toContain('color:var(--gild-text-error)')
    expect(rulesOf(wrapper.find('svg').element)).toContain(`width:${darkTheme.icon.sm}`)
    const title = wrapper.find('h2')
    expect(rulesOf(title.element)).toContain('color:var(--gild-text-error)')
    const caption = wrapper.find('.caption')
    expect(caption.text()).toBe('Caption')
    expect(rulesOf(caption.element)).toContain('color:var(--gild-text-error)')
  })

  it('draws the brackets of a bracketBox and the hover of an interactive card', () => {
    const bracket = allRules(surfaceOf(mountComponent(Card, { variant: 'bracketBox' })).element)
    expect(bracket).toContain('position:relative')
    expect(bracket).toContain('border-top-left-radius:0')
    expect(bracket).toMatch(/::before\{[^}]*border-top:2px solid var\(--gild-border-primary\)/)
    const interactive = allRules(
      surfaceOf(mountComponent(Card, { variant: 'interactive' })).element
    )
    expect(interactive).toMatch(/:hover\{background-color:var\(--gild-background-secondary\)/)
  })

  it('takes its variant and the props of its parts from the theme, the instance winning', () => {
    const themes = defineThemes({ light: darkTheme }, {
      Card: {
        defaultProps: {
          variant: 'bracketBox',
          titleProps: { color: 'error', mb: 2 },
          captionProps: { color: 'success' },
          iconProps: { color: 'secondary' },
        },
      },
    } satisfies ThemeComponents)
    const wrapper = mountComponent(
      Card,
      { icon: 'add', title: 'Title', caption: 'Caption', titleProps: { mb: 3 } },
      {},
      themes.light
    )
    expect(rulesOf(surfaceOf(wrapper).element)).toContain('position:relative')
    const [icon, title, caption] = surfaceOf(wrapper).element.children
    expect(rulesOf(icon)).toContain('color:var(--gild-text-secondary)')
    expect(rulesOf(title)).toContain('color:var(--gild-text-error)')
    expect(rulesOf(title)).toContain('margin-bottom:var(--gild-space-3)')
    expect(rulesOf(caption)).toContain('color:var(--gild-text-success)')
    const defaulted = createTheme(darkTheme, { defaults: { cardVariant: 'interactive' } })
    expect(allRules(surfaceOf(mountComponent(Card, {}, {}, defaulted)).element)).toMatch(
      /:hover\{background-color:var\(--gild-background-secondary\)/
    )
  })

  it('takes the props of Paper, its direction, class, style and attributes', () => {
    const sheet = StyleSheet.create({ own: { color: 'red' } })
    const surface = surfaceOf(
      mountComponent(Card, {
        elevation: 4,
        flexDirection: 'row',
        class: 'a',
        style: sheet.own,
        'data-testid': 'card',
        'aria-label': 'Card',
      })
    )
    const rules = rulesOf(surface.element)
    expect(rules).toContain('box-shadow:var(--gild-shadows-4)')
    expect(rules).toContain('flex-direction:row')
    expect(rules).toContain('color:red')
    expect(surface.classes()).toContain('a')
    expect(surface.attributes()).toMatchObject({ 'data-testid': 'card', 'aria-label': 'Card' })
  })

  it('gives each slot its slotProps and the theme its styleOverrides', () => {
    const themes = defineThemes({ light: darkTheme }, {
      Card: {
        styleOverrides: {
          root: { opacity: 0.5 },
          title: { letterSpacing: '1px' },
          caption: { letterSpacing: '2px' },
          icon: { opacity: 0.25 },
        },
      },
    } satisfies ThemeComponents)
    const wrapper = mountComponent(
      Card,
      {
        icon: 'add',
        title: 'Title',
        caption: 'Caption',
        slotProps: {
          root: { 'data-part': 'root' },
          icon: { 'data-part': 'icon' },
          title: { className: 'title' },
          caption: { 'aria-details': 'caption' },
        },
      },
      {},
      themes.light
    )
    const surface = surfaceOf(wrapper)
    expect(surface.attributes('data-part')).toBe('root')
    expect(rulesOf(surface.element)).toContain('opacity:0.5')
    const [icon, title, caption] = surface.element.children
    expect(icon.getAttribute('data-part')).toBe('icon')
    expect(rulesOf(icon)).toContain('opacity:0.25')
    expect(title.classList).toContain('title')
    expect(rulesOf(title)).toContain('letter-spacing:1px')
    expect(caption.getAttribute('aria-details')).toBe('caption')
    expect(rulesOf(caption)).toContain('letter-spacing:2px')
  })
})
