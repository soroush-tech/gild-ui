import { defineComponent, h } from 'vue'
import { createTheme, darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '../styled'
import { getStyleCache } from '../engine'
import { mountComponent, rulesOf } from '../testing/css'
import { Link } from './Link'

const sheet = StyleSheet.create({ own: { opacity: 0.5 } })
const anchorOf = (
  props: Record<string, unknown> = {},
  theme?: Parameters<typeof mountComponent>[3]
) => mountComponent(Link, props, { default: () => 'go' }, theme).find('a')
/** Every rule written for the element's classes, the ones under a pseudo-class too. */
const allRules = (element: Element) => {
  const { css } = getStyleCache().extract()
  return Array.from(element.classList)
    .flatMap((name) => css.match(new RegExp(String.raw`\.${name}[^{]*\{[^}]*\}`, 'g')) ?? [])
    .join('')
}

describe('Link', () => {
  it('renders an anchor in the accent color, underlined, inheriting the type', () => {
    const anchor = anchorOf({ href: '/x' })
    expect(anchor.attributes('href')).toBe('/x')
    expect(anchor.text()).toBe('go')
    const rules = rulesOf(anchor.element)
    expect(rules).toContain('text-decoration:underline')
    expect(rules).toContain('color:var(--gild-text-primary)')
    expect(rules).not.toContain('font-size')
  })

  it('takes the primary color on hover and a ring on keyboard focus', () => {
    const rules = allRules(anchorOf().element)
    expect(rules).toMatch(/:hover\{color:var\(--gild-palette-primary-main\)/)
    expect(rules).toMatch(/:focus-visible\{outline:2px solid var\(--gild-palette-primary-main\)/)
  })

  it('is underlined on hover or never', () => {
    const hover = allRules(anchorOf({ underline: 'hover' }).element)
    expect(hover).toContain('text-decoration:none')
    expect(hover).toMatch(/::after\{content:"";/)
    expect(rulesOf(anchorOf({ underline: 'none' }).element)).toContain('text-decoration:none')
  })

  it('takes a color, a variant and the attributes of an anchor', () => {
    const anchor = anchorOf({
      color: 'secondary',
      variant: 'h2',
      target: '_blank',
      class: 'mine',
      style: sheet.own,
    })
    expect(anchor.attributes()).toMatchObject({ target: '_blank', rel: 'noopener noreferrer' })
    expect(anchor.classes()).toContain('mine')
    const rules = rulesOf(anchor.element)
    expect(rules).toContain('color:var(--gild-text-secondary)')
    expect(rules).toContain(`font-size:var(--gild-font-sizes-${darkTheme.typography.h2.fontSize})`)
    expect(rules).toContain('opacity:0.5')
    expect(anchorOf({ target: '_blank', rel: 'author' }).attributes('rel')).toBe('author')
  })

  it('renders a router link through as', () => {
    const RouterLink = defineComponent(
      (props: { to: string }, { slots, attrs }) =>
        () =>
          h('a', { ...attrs, href: props.to }, slots.default?.()),
      { props: ['to'], inheritAttrs: false }
    )
    const anchor = mountComponent(
      Link,
      { as: RouterLink, to: '/home' },
      { default: () => 'home' }
    ).find('a')
    expect(anchor.attributes('href')).toBe('/home')
    expect(rulesOf(anchor.element)).toContain('text-decoration:underline')
  })

  describe('theme', () => {
    it('takes the underline and the accent color of the theme defaults', () => {
      const theme = createTheme(darkTheme, {
        defaults: { linkUnderline: 'none', accentTextColor: 'secondary' },
      })
      const rules = rulesOf(anchorOf({}, theme).element)
      expect(rules).toContain('text-decoration:none')
      expect(rules).toContain('color:var(--gild-text-secondary)')
    })

    it('applies theme.components.Link', () => {
      const themes = defineThemes(
        { light: darkTheme },
        { Link: { styleOverrides: { root: { letterSpacing: '1px' } } } }
      )
      expect(rulesOf(anchorOf({}, themes.light).element)).toContain('letter-spacing:1px')
    })
  })
})
