import { h } from 'vue'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet, type ThemeComponents } from '..'
import { mountComponent, rulesOf } from '../testing/css'
import { Fab } from './Fab'

const icon = () => h('svg', { 'data-icon': '' })

describe('Fab', () => {
  it('is a raised, contained circle as tall as an avatar, with its icon', () => {
    const wrapper = mountComponent(Fab, { 'aria-label': 'Add' }, { default: icon })
    const button = wrapper.find('button')
    expect(button.attributes('aria-label')).toBe('Add')
    expect(button.find('[data-icon]').exists()).toBe(true)
    expect(button.find('[data-fab-label]').exists()).toBe(false)
    const rules = rulesOf(button.element)
    expect(rules).toContain('background-color:var(--gild-palette-primary-main)')
    expect(rules).toContain('height:var(--gild-avatar-md)')
    expect(rules).toContain('border-radius:50%')
    expect(rules).toContain('box-shadow:var(--gild-shadows-6)')
    // Its own props are not attributes.
    expect(button.attributes('fabvariant')).toBeUndefined()
  })

  it('is a pill with its icon and a one-line label when extended', () => {
    const wrapper = mountComponent(
      Fab,
      { variant: 'extended' },
      { default: () => 'Compose', startIcon: icon }
    )
    const button = wrapper.find('button')
    expect(button.text()).toBe('Compose')
    expect(button.find('[data-icon]').exists()).toBe(true)
    const label = button.find('[data-fab-label]')
    expect(label.attributes('data-fab-label')).toBe('')
    expect(rulesOf(label.element)).toContain('white-space:nowrap')
    expect(rulesOf(label.element.parentElement as Element)).toContain('grid-template-columns:1fr')
    const rules = rulesOf(button.element)
    expect(rules).toContain('border-radius:9999px')
    expect(rules).toContain('padding-left:var(--gild-space-2)')
  })

  it('draws a collapsed extended fab as its icon alone, the label kept in the tree', () => {
    const wrapper = mountComponent(
      Fab,
      { variant: 'extended', isCollapsed: true },
      { default: () => 'Compose', startIcon: icon }
    )
    const label = wrapper.find('[data-fab-label]')
    expect(label.text()).toBe('Compose')
    expect(rulesOf(label.element.parentElement as Element)).toContain('grid-template-columns:0fr')
    expect(rulesOf(wrapper.find('button').element)).toContain('padding-left:0')
  })

  it('leaves out the icon slot of a circular fab, and the collapse', () => {
    const wrapper = mountComponent(
      Fab,
      { 'is-collapsed': true },
      { default: () => '+', startIcon: icon }
    )
    expect(wrapper.find('[data-icon]').exists()).toBe(false)
    expect(rulesOf(wrapper.find('button').element)).toContain('border-radius:50%')
  })

  it('takes its color and size, and the defaults of the theme', () => {
    const own = mountComponent(Fab, { color: 'secondary', size: 'lg' }).find('button')
    expect(rulesOf(own.element)).toContain('var(--gild-palette-secondary-main)')
    expect(rulesOf(own.element)).toContain('height:var(--gild-avatar-lg)')
    const themes = defineThemes({ light: darkTheme }, {
      Fab: { defaultProps: { variant: 'extended', color: 'secondary', size: 'sm' } },
    } satisfies ThemeComponents)
    const themed = mountComponent(Fab, {}, { default: () => 'Go' }, themes.light)
    expect(themed.find('[data-fab-label]').exists()).toBe(true)
    expect(rulesOf(themed.find('button').element)).toContain('height:var(--gild-avatar-sm)')
  })

  it('is a button: a click, disabled', async () => {
    const onClick = vi.fn()
    const wrapper = mountComponent(Fab, { onClick, 'aria-label': 'Add' })
    await wrapper.find('button').trigger('click')
    expect(onClick).toHaveBeenCalledOnce()
    expect(mountComponent(Fab, { disabled: true }).find('button').attributes('disabled')).toBe('')
  })

  it('overrides its slots, then its style and class', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.5 }, label: { color: 'red' } })
    const wrapper = mountComponent(
      Fab,
      {
        variant: 'extended',
        class: 'mine',
        style: sheet.own,
        m: 2,
        slotProps: {
          root: { 'data-root': 'r' },
          label: { className: 'label' },
          labelText: { style: sheet.label },
        },
      },
      { default: () => 'Go' }
    )
    const button = wrapper.find('button')
    expect(button.classes()).toContain('mine')
    expect(button.attributes('data-root')).toBe('r')
    expect(rulesOf(button.element)).toContain('opacity:0.5')
    expect(rulesOf(button.element)).toContain('margin:var(--gild-space-2)')
    expect(wrapper.find('.label').exists()).toBe(true)
    expect(rulesOf(wrapper.find('.label').element)).toContain('display:grid')
    expect(rulesOf(wrapper.find('[data-fab-label]').element)).toContain('color:red')
  })
})
