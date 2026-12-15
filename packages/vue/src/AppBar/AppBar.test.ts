import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { mountComponent, rulesOf } from '../testing/css'
import { AppBar } from './AppBar'

describe('AppBar', () => {
  it('is a header across the width, above the page, with the shadow, padding and font size of its size', () => {
    const wrapper = mountComponent(AppBar, {}, { default: () => 'Title' })
    const header = wrapper.find('header')
    expect(header.text()).toBe('Title')
    const rules = rulesOf(header.element)
    expect(rules).toContain('display:flex')
    expect(rules).toContain('flex-shrink:0')
    expect(rules).toContain('width:100%')
    expect(rules).toContain('box-shadow:var(--gild-shadows-4)')
    expect(rules).toContain(`padding-top:var(--gild-space-${darkTheme.sizes.md.paddingTop})`)
    expect(rules).toContain(`font-size:var(--gild-font-sizes-${darkTheme.sizes.md.fontSize})`)
    expect(rules).toContain('z-index:var(--gild-z-order-app-bar)')
  })

  it('takes its color, position, elevation, size and blur, and keeps them off the element', () => {
    const header = mountComponent(AppBar, {
      color: 'paper',
      position: 'sticky',
      elevation: 0,
      size: 'sm',
      blur: true,
      top: 0,
    }).find('header')
    const rules = rulesOf(header.element)
    expect(rules).toContain('background-color:var(--gild-background-paper)')
    expect(rules).toContain('position:sticky')
    expect(rules).toContain('top:var(--gild-space-0)')
    expect(rules).toContain('box-shadow:var(--gild-shadows-0)')
    expect(rules).toContain('padding-top:var(--gild-space-0-5)')
    expect(rules).toContain('backdrop-filter:blur(var(--gild-blur))')
    expect(Object.keys(header.attributes())).toEqual(['class'])
  })

  it('lets a zIndex prop win over its own stacking order', () => {
    const rules = rulesOf(mountComponent(AppBar, { zIndex: 7 }).find('header').element)
    expect(rules.indexOf('z-index:7')).toBeGreaterThan(rules.indexOf('z-index:var('))
  })

  it('puts its class, style, attributes and listeners on its element', async () => {
    const onClick = vi.fn()
    const sheet = StyleSheet.create({ own: { color: 'red' } })
    const header = mountComponent(AppBar, {
      class: 'a',
      style: sheet.own,
      'aria-label': 'Main',
      onClick,
    }).find('header')
    expect(header.classes()).toContain('a')
    expect(header.attributes('aria-label')).toBe('Main')
    expect(rulesOf(header.element)).toContain('color:red')
    await header.trigger('click')
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('applies theme.components.AppBar', () => {
    const themes = defineThemes(
      { light: darkTheme },
      { AppBar: { styleOverrides: { root: { color: 'red' } } } }
    )
    expect(rulesOf(mountComponent(AppBar, {}, {}, themes.light).find('header').element)).toContain(
      'color:red'
    )
  })
})
