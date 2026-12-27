import { h } from 'vue'
import { darkTheme } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { mountComponent, rulesOf } from '../testing/css'
import { ButtonGroup } from '../ButtonGroup'
import { ToggleButton } from './ToggleButton'

describe('ToggleButton', () => {
  it('is an outlined button of the neutral color, not pressed', () => {
    const wrapper = mountComponent(ToggleButton, { value: 'bold' }, { default: () => 'Bold' })
    const button = wrapper.find('button')
    expect(button.text()).toBe('Bold')
    expect(button.attributes('type')).toBe('button')
    expect(button.attributes('value')).toBe('bold')
    expect(button.attributes('aria-pressed')).toBe('false')
    // Its own props are not attributes.
    expect(button.attributes('isselected')).toBeUndefined()
    const rules = rulesOf(button.element)
    expect(rules).toContain('color:var(--gild-text-primary)')
    expect(rules).toContain('border-color:var(--gild-border-light)')
  })

  it('fills a selected toggle in its color', () => {
    const wrapper = mountComponent(ToggleButton, { value: 1, isSelected: true, color: 'primary' })
    const button = wrapper.find('button')
    expect(button.attributes('aria-pressed')).toBe('true')
    expect(rulesOf(button.element)).toContain('border-color:var(--gild-palette-primary-main)')
  })

  it('writes a selected toggle in the neutral color in that color', () => {
    const wrapper = mountComponent(
      ToggleButton,
      { value: 'bold', isSelected: true },
      { default: () => 'Bold' }
    )
    const rules = rulesOf(wrapper.find('button').element)
    expect(rules).toContain('color:var(--gild-palette-default-main)')
    expect(rules).toContain('border-color:var(--gild-palette-default-main)')
  })

  it('calls the listener of the app, then sends `change` with its value', async () => {
    const order: string[] = []
    const wrapper = mountComponent(ToggleButton, {
      value: 'a',
      onClick: () => order.push('click'),
      onChange: (value: string) => order.push(`change:${value}`),
    })
    await wrapper.find('button').trigger('click')
    expect(order).toEqual(['click', 'change:a'])
  })

  it('takes the color of the ButtonGroup around it, and its own over it', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.5 } })
    const wrapper = mountComponent(
      ButtonGroup,
      { color: 'secondary' },
      {
        default: () => [
          h(ToggleButton, { value: 'a', isSelected: true }),
          h(ToggleButton, {
            value: 'b',
            isSelected: true,
            color: 'primary',
            class: 'mine',
            style: sheet.own,
            type: 'submit',
          }),
        ],
      }
    )
    const [grouped, own] = wrapper.findAll('button')
    expect(rulesOf(grouped.element)).toContain('var(--gild-palette-secondary-main)')
    expect(rulesOf(own.element)).toContain('var(--gild-palette-primary-main)')
    expect(own.classes()).toContain('mine')
    expect(own.attributes('type')).toBe('submit')
    expect(rulesOf(own.element)).toContain('opacity:0.5')
  })

  it("is `default` with no color, else the color of the theme's defaultProps", () => {
    const wrapper = mountComponent(ToggleButton, { value: 'a', isSelected: true }, {}, darkTheme)
    expect(rulesOf(wrapper.find('button').element)).toContain(
      'border-color:var(--gild-palette-default-main)'
    )
    document.body.innerHTML = ''
    const themed = mountComponent(
      ToggleButton,
      { value: 'a', isSelected: true },
      {},
      { ...darkTheme, components: { ToggleButton: { defaultProps: { color: 'info' } } } }
    )
    expect(rulesOf(themed.find('button').element)).toContain(
      'border-color:var(--gild-palette-info-main)'
    )
  })
})
