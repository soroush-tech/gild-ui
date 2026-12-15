import { defineComponent, h } from 'vue'
import { StyleSheet } from '..'
import { mountComponent, mountThemed, rulesOf } from '../testing/css'
import { NavTree } from './NavTree'
import { NavLink } from './NavLink'

describe('NavLink', () => {
  it('is an anchor to its page, named by its content', () => {
    const link = mountComponent(
      NavLink,
      { href: '/components/button/' },
      { default: () => 'Button' }
    ).find('a')
    expect(link.attributes('href')).toBe('/components/button/')
    expect(link.attributes('aria-current')).toBeUndefined()
    expect(link.attributes('target')).toBeUndefined()
    expect(link.attributes('iscurrent')).toBeUndefined()
    expect(link.text()).toBe('Button')
    expect(link.element.children).toHaveLength(1)
    const rules = rulesOf(link.element)
    expect(rules).toContain('text-decoration:none')
    expect(rules).toContain('font-weight:400')
    expect(rules).toContain('background-color:transparent')
    expect(rulesOf(link.element.children[0])).toContain('flex:1 1 auto')
  })

  it('marks the current page with aria-current, and fills it', () => {
    const link = mountComponent(
      NavLink,
      { href: '/', isCurrent: true },
      { default: () => 'Here' }
    ).find('a')
    expect(link.attributes('aria-current')).toBe('page')
    expect(rulesOf(link.element)).toContain('font-weight:600')
  })

  it('shows a note beside its name', () => {
    const link = mountComponent(
      NavLink,
      { href: '/markdown/' },
      { default: () => 'Markdown', note: () => 'v1.2.3' }
    ).find('a')
    expect(link.element.children).toHaveLength(2)
    expect(link.element.children[1].textContent).toBe('v1.2.3')
    expect(rulesOf(link.element.children[1])).toContain('flex-shrink:0')
  })

  it('opens an external page in a tab of its own, with an arrow after its name', () => {
    const link = mountComponent(
      NavLink,
      { href: 'https://example.com', isExternal: true },
      { default: () => 'Source' }
    ).find('a')
    expect(link.attributes('target')).toBe('_blank')
    expect(link.attributes('rel')).toBe('noopener noreferrer')
    expect(link.find('svg').attributes('aria-hidden')).toBe('true')
  })

  it('takes the anchor attributes of its own over what isExternal sets', () => {
    const link = mountComponent(
      NavLink,
      { href: 'https://example.com', isExternal: true, target: '_self', rel: 'author' },
      { default: () => 'Source' }
    ).find('a')
    expect(link.attributes('target')).toBe('_self')
    expect(link.attributes('rel')).toBe('author')
  })

  it('takes its color from its NavTree, or its own', () => {
    const wrapper = mountThemed(() =>
      h(NavTree, { color: 'secondary' }, () => [
        h(NavLink, { href: '/a', isCurrent: true }, () => 'Tree'),
        h(NavLink, { href: '/b', isCurrent: true, color: 'primary' }, () => 'Own'),
      ])
    )
    const [tree, own] = wrapper.findAll('a')
    expect(rulesOf(tree.element)).toContain('palette-secondary-main')
    expect(rulesOf(own.element)).toContain('palette-primary-main')
  })

  it('renders a router link through as', () => {
    const RouterLink = defineComponent({
      props: { to: String },
      setup:
        (props, { slots, attrs }) =>
        () =>
          h('a', { ...attrs, href: props.to, 'data-router': '' }, slots.default?.()),
    })
    const link = mountComponent(
      NavLink,
      { as: RouterLink, to: '/docs/', href: '/docs/' },
      { default: () => 'Docs' }
    ).find('a')
    expect(link.attributes('data-router')).toBe('')
    expect(link.attributes('href')).toBe('/docs/')
    expect(link.text()).toBe('Docs')
  })

  it('overrides its slots, then its style and class', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.5 } })
    const link = mountComponent(
      NavLink,
      {
        href: '/',
        class: 'mine',
        style: sheet.own,
        slotProps: {
          root: { 'data-root': 'r' },
          label: { 'data-label': 'l' },
          note: { 'data-note': 'n' },
        },
      },
      { default: () => 'A', note: () => 'n' }
    ).find('a')
    expect(link.classes()).toContain('mine')
    expect(link.attributes('data-root')).toBe('r')
    expect(rulesOf(link.element)).toContain('opacity:0.5')
    expect(link.find('[data-label]').text()).toBe('A')
    expect(link.find('[data-note]').text()).toBe('n')
  })
})
