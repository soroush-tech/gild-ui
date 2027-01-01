import { defineComponent, h, nextTick, ref } from 'vue'
import { darkTheme } from '@gild-ui/core/theme'
import { mountComponent, mountThemed, rulesOf } from '../testing/css'
import { StyleSheet } from '..'
import { getStyleCache } from '../engine'
import { ToggleButton } from './ToggleButton'
import { ToggleButtonGroup } from './ToggleButtonGroup'
import type { ToggleButtonValue } from './ToggleButtonGroupContext'

type Selection = ToggleButtonValue | ToggleButtonValue[] | null

const buttons = () => [
  h(ToggleButton, { value: 'a' }, { default: () => 'A' }),
  h(ToggleButton, { value: 'b' }, { default: () => 'B' }),
]

// The rules written for the selected buttons in an element: selectors below its classes.
const childRulesOf = (element: Element) => {
  const { css } = getStyleCache().extract()
  return Array.from(element.classList)
    .flatMap((name) => css.match(new RegExp(String.raw`\.${name} [^{]+\{[^}]*\}`, 'g')) ?? [])
    .join('')
}

const pressed = (wrapper: ReturnType<typeof mountThemed>) =>
  wrapper.findAll('button').map((button) => button.attributes('aria-pressed'))

describe('ToggleButtonGroup', () => {
  it('is a ButtonGroup of outlined buttons, none pressed by default', () => {
    const wrapper = mountComponent(
      ToggleButtonGroup,
      { 'aria-label': 'Align' },
      { default: buttons }
    )
    const group = wrapper.find('[role="group"]')
    expect(group.attributes('aria-label')).toBe('Align')
    expect(rulesOf(group.element)).toContain('display:inline-flex')
    expect(pressed(wrapper)).toEqual(['false', 'false'])
  })

  it('follows the presses with v-model when exclusive', async () => {
    const value = ref<Selection>('a')
    const onChange = vi.fn()
    const wrapper = mountThemed(() =>
      h(
        ToggleButtonGroup,
        {
          isExclusive: true,
          modelValue: value.value,
          'onUpdate:modelValue': (next: Selection) => (value.value = next),
          onChange,
        },
        { default: buttons }
      )
    )
    expect(pressed(wrapper)).toEqual(['true', 'false'])
    await wrapper.findAll('button')[1].trigger('click')
    expect(value.value).toBe('b')
    expect(onChange).toHaveBeenCalledWith('b')
    await nextTick()
    expect(pressed(wrapper)).toEqual(['false', 'true'])
    await wrapper.findAll('button')[1].trigger('click')
    expect(value.value).toBeNull()
    await nextTick()
    expect(pressed(wrapper)).toEqual(['false', 'false'])
  })

  it('selects several values with `value` and `change`', async () => {
    const App = defineComponent(() => {
      const value = ref<Selection>(['a'])
      return () =>
        h(
          ToggleButtonGroup,
          { value: value.value, onChange: (next: Selection) => (value.value = next) },
          { default: buttons }
        )
    })
    const wrapper = mountThemed(() => h(App))
    expect(pressed(wrapper)).toEqual(['true', 'false'])
    await wrapper.findAll('button')[1].trigger('click')
    await nextTick()
    expect(pressed(wrapper)).toEqual(['true', 'true'])
    await wrapper.findAll('button')[0].trigger('click')
    await nextTick()
    expect(pressed(wrapper)).toEqual(['false', 'true'])
  })

  it('restores the edge of a selected button in the color of the group, and gives its look on', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.5 } })
    const wrapper = mountComponent(
      ToggleButtonGroup,
      {
        value: 'a',
        color: 'primary',
        orientation: 'vertical',
        size: 'lg',
        class: 'mine',
        style: sheet.own,
      },
      { default: buttons }
    )
    const group = wrapper.find('[role="group"]')
    const rules = rulesOf(group.element)
    expect(childRulesOf(group.element)).toContain(
      '> [aria-pressed="true"]:not(:first-of-type){border-top-color:var(--gild-palette-primary-main);}'
    )
    expect(rules).toContain('flex-direction:column')
    expect(rules).toContain('opacity:0.5')
    expect(group.classes()).toContain('mine')
    expect(rulesOf(wrapper.find('button').element)).toContain('var(--gild-palette-primary-main)')
  })

  it("draws its edges in `default` by default, else the color of the theme's defaultProps", () => {
    const wrapper = mountComponent(ToggleButtonGroup, {}, { default: buttons })
    expect(childRulesOf(wrapper.find('[role="group"]').element)).toContain(
      'border-inline-start-color:var(--gild-palette-default-main)'
    )
    document.body.innerHTML = ''
    const themed = mountComponent(
      ToggleButtonGroup,
      {},
      { default: buttons },
      { ...darkTheme, components: { ToggleButtonGroup: { defaultProps: { color: 'info' } } } }
    )
    expect(childRulesOf(themed.find('[role="group"]').element)).toContain(
      'border-inline-start-color:var(--gild-palette-info-main)'
    )
  })
})
