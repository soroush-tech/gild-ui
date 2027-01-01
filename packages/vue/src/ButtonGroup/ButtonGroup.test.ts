import { h, nextTick, ref } from 'vue'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { getStyleCache } from '../engine'
import { mountComponent, mountThemed, rulesOf } from '../testing/css'
import { Button } from '../Button'
import { ButtonGroup } from './ButtonGroup'

/** Every rule of the stylesheet that names one of the element's classes: its nested selectors too. */
const allRulesOf = (element: Element): string => {
  const { css } = getStyleCache().extract()
  return Array.from(element.classList)
    .flatMap((name) => css.match(new RegExp(String.raw`[^{}]*\.${name}[^{]*\{[^}]*\}`, 'g')) ?? [])
    .join('')
}

const buttons = () => [h(Button, () => 'One'), h(Button, () => 'Two'), h(Button, () => 'Three')]

describe('ButtonGroup', () => {
  it('is a group of its buttons, inline, a row', () => {
    const wrapper = mountComponent(ButtonGroup, { 'aria-label': 'Actions' }, { default: buttons })
    const group = wrapper.find('[role="group"]')
    expect(group.element.tagName).toBe('DIV')
    expect(group.attributes('aria-label')).toBe('Actions')
    expect(group.findAll('button')).toHaveLength(3)
    const rules = rulesOf(group.element)
    expect(rules).toContain('display:inline-flex')
    expect(rules).toContain('flex-direction:row')
    // Its own props are not attributes.
    expect(group.attributes('orientation')).toBeUndefined()
    expect(group.attributes('variant')).toBeUndefined()
  })

  it('rounds the outer corners of a row on its start and end sides, and joins the seams', () => {
    const group = mountComponent(ButtonGroup, {}, { default: buttons }).find('[role="group"]')
    const rules = allRulesOf(group.element)
    expect(rules).toContain('border-start-start-radius:var(--gild-radii-md)')
    expect(rules).toContain('border-end-end-radius:var(--gild-radii-md)')
    expect(rules).toContain('border-inline-start-color:transparent')
    expect(rules).toContain('margin-inline-start:calc(var(--gild-border-widths-thin) * -1)')
  })

  it('stacks a column, rounded at the top and the bottom, with its own radius', () => {
    const group = mountComponent(
      ButtonGroup,
      { orientation: 'vertical', borderRadius: 'lg', variant: 'contained' },
      { default: buttons }
    ).find('[role="group"]')
    const rules = allRulesOf(group.element)
    expect(rules).toContain('flex-direction:column')
    expect(rules).toContain('border-top-left-radius:var(--gild-radii-lg)')
    expect(rules).toContain('border-top-color:var(--gild-palette-primary-dark)')
  })

  it('gives its buttons its variant, outlined by default', () => {
    const wrapper = mountComponent(ButtonGroup, {}, { default: buttons })
    expect(rulesOf(wrapper.find('button').element)).toContain(
      'solid var(--gild-palette-primary-main)'
    )
    const contained = mountComponent(ButtonGroup, { variant: 'contained' }, { default: buttons })
    expect(rulesOf(contained.find('button').element)).toContain(
      'background-color:var(--gild-palette-primary-main)'
    )
  })

  it('gives its buttons its color, size, disabled and full width', () => {
    const wrapper = mountComponent(
      ButtonGroup,
      { color: 'secondary', size: 'lg', disabled: true, 'full-width': true },
      { default: buttons }
    )
    const group = wrapper.find('[role="group"]')
    expect(allRulesOf(group.element)).toContain('width:100%')
    const button = wrapper.find('button')
    expect(button.attributes('disabled')).toBeDefined()
    const rules = rulesOf(button.element)
    expect(rules).toContain('var(--gild-palette-secondary-main)')
    expect(rules).toContain('width:100%')
    expect(rules).toContain(`font-size:var(--gild-font-sizes-${darkTheme.sizes.lg.fontSize})`)
  })

  it('lets a button keep its own props', () => {
    const wrapper = mountComponent(
      ButtonGroup,
      { color: 'secondary', disabled: true },
      {
        default: () => [
          h(Button, { color: 'primary', variant: 'contained', disabled: false }, () => 'Own'),
        ],
      }
    )
    const button = wrapper.find('button')
    expect(button.attributes('disabled')).toBeUndefined()
    expect(rulesOf(button.element)).toContain('background-color:var(--gild-palette-primary-main)')
  })

  it('updates its buttons when its props change', async () => {
    const disabled = ref(false)
    const wrapper = mountThemed(() => h(ButtonGroup, { disabled: disabled.value }, buttons))
    expect(wrapper.find('button').attributes('disabled')).toBeUndefined()
    disabled.value = true
    await nextTick()
    expect(wrapper.find('button').attributes('disabled')).toBeDefined()
  })

  it('takes a tag, the space props, a class, a style and the theme', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.5 } })
    const themes = defineThemes(
      { light: darkTheme },
      { ButtonGroup: { styleOverrides: { root: { color: 'red' } } } }
    )
    const group = mountComponent(
      ButtonGroup,
      { as: 'section', m: 2, class: 'mine', style: sheet.own },
      { default: buttons },
      themes.light
    ).find('[role="group"]')
    expect(group.element.tagName).toBe('SECTION')
    expect(group.classes()).toContain('mine')
    const rules = rulesOf(group.element)
    expect(rules).toContain('margin:var(--gild-space-2)')
    expect(rules).toContain('opacity:0.5')
    expect(rules).toContain('color:red')
  })
})
