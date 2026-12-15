import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '../styled'
import { mountComponent, rulesOf } from '../testing/css'
import { Backdrop } from './Backdrop'

const sheet = StyleSheet.create({ own: { color: 'red' } })

describe('Backdrop', () => {
  it('is a fixed scrim over the viewport, behind the content, in the backdrop color', () => {
    const { element } = mountComponent(Backdrop).find('div')
    const rules = rulesOf(element)
    expect(rules).toContain('position:fixed')
    expect(rules).toContain('inset:0')
    expect(rules).toContain('z-index:-1')
    expect(rules).toContain('pointer-events:none')
    expect(rules).toContain('background-color:var(--gild-background-backdrop)')
  })

  it('takes another background, the style props, style, class and the attributes', () => {
    const onClick = vi.fn()
    const wrapper = mountComponent(
      Backdrop,
      { bg: 'paper', p: 2, style: sheet.own, class: 'mine', 'aria-hidden': 'true', onClick },
      { default: () => 'content' }
    )
    const div = wrapper.find('div')
    const rules = rulesOf(div.element)
    expect(rules).toContain('background-color:var(--gild-background-paper)')
    expect(rules).toContain('padding:var(--gild-space-2)')
    expect(rules).toContain('color:red')
    expect(div.classes()).toContain('mine')
    expect(div.attributes('aria-hidden')).toBe('true')
    expect(div.text()).toBe('content')
    div.element.click()
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('applies theme.components.Backdrop', () => {
    const themes = defineThemes(
      { light: darkTheme },
      { Backdrop: { styleOverrides: { root: { opacity: 0.8 } } } }
    )
    expect(rulesOf(mountComponent(Backdrop, {}, {}, themes.light).find('div').element)).toContain(
      'opacity:0.8'
    )
  })
})
