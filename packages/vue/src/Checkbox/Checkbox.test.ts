import { h, nextTick, ref } from 'vue'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { getStyleCache } from '../engine'
import { mountComponent, mountThemed, must, rulesOf } from '../testing/css'
import { FormControl } from '../FormControl'
import { FormHelperText } from '../FormHelperText'
import { expectControlOverrides, expectFieldOfFormControl } from '../testing/selectionControl'
import { Checkbox } from './Checkbox'

const input = () => must(document.querySelector('input'))
const root = () => must(document.querySelector('label'))
const icon = () => must(document.querySelector('label > span'))
const label = () => document.querySelector('label > span:last-child')
const css = () => getStyleCache().extract().css

describe('Checkbox', () => {
  it('is a label around a hidden checkbox input, its three icons and its label', () => {
    mountComponent(Checkbox, {}, { default: () => 'Accept' })
    expect(input().type).toBe('checkbox')
    expect(input().checked).toBe(false)
    expect(input().indeterminate).toBe(false)
    expect(input().hasAttribute('data-indeterminate')).toBe(false)
    expect(input().disabled).toBe(false)
    expect(Array.from(icon().children, (span) => span.className)).toEqual([
      'cb-unchecked',
      'cb-checked',
      'cb-indeterminate',
    ])
    expect(icon().querySelectorAll('svg')).toHaveLength(3)
    expect(icon().querySelector('svg')?.getAttribute('aria-hidden')).toBe('true')
    expect(label()?.textContent).toBe('Accept')
    // Unchecked in the controls' track; checked and indeterminate in the palette's pair.
    expect(css()).toContain('.cb-unchecked{color:var(--gild-control-track)')
    expect(css()).toMatch(
      /\.cb-checked,[^{]*\.cb-indeterminate\{color:var\(--gild-palette-default-main\)/
    )
    expect(css()).toContain('.cb-checked .cb-mark{stroke:var(--gild-palette-default-contrast-text)')
    expect(css()).toContain(
      '.cb-indeterminate .cb-mark{fill:var(--gild-palette-default-contrast-text)'
    )
    expect(rulesOf(root())).toContain('cursor:pointer')
    expect(rulesOf(icon())).toContain('font-size:var(--gild-icon-md)')
    expect(rulesOf(input())).toContain('opacity:0')
    expect(css()).toContain('input:indeterminate ~ span > .cb-checked{display:none')
  })

  it("takes its color from the theme's defaultProps when it has none", () => {
    mountComponent(
      Checkbox,
      {},
      {},
      {
        ...darkTheme,
        components: { Checkbox: { defaultProps: { color: 'info' } } },
      }
    )
    expect(css()).toMatch(
      /\.cb-checked,[^{]*\.cb-indeterminate\{color:var\(--gild-palette-info-main\)/
    )
  })

  it('has no label without a default slot', () => {
    mountComponent(Checkbox, { 'aria-label': 'Accept' })
    expect(document.querySelectorAll('label > span')).toHaveLength(1)
    expect(input().getAttribute('aria-label')).toBe('Accept')
  })

  it('keeps its own state from defaultChecked, and tells of each toggle', async () => {
    const onChange = vi.fn()
    const onUpdate = vi.fn()
    mountComponent(Checkbox, {
      defaultChecked: true,
      onChange,
      'onUpdate:modelValue': onUpdate,
    })
    expect(input().checked).toBe(true)
    input().click()
    await nextTick()
    expect(input().checked).toBe(false)
    expect(onUpdate).toHaveBeenLastCalledWith(false)
    expect(onChange.mock.calls[0][0]).toBeInstanceOf(Event)
  })

  it('follows v-model', async () => {
    const accepted = ref(false)
    mountThemed(() =>
      h(Checkbox, {
        modelValue: accepted.value,
        'onUpdate:modelValue': (value: boolean) => {
          accepted.value = value
        },
      })
    )
    input().click()
    await nextTick()
    expect(accepted.value).toBe(true)
    expect(input().checked).toBe(true)
    accepted.value = false
    await nextTick()
    expect(input().checked).toBe(false)
  })

  it('stays as checked says when the app does not change it', async () => {
    mountComponent(Checkbox, { checked: true })
    input().click()
    expect(input().checked).toBe(false)
    await nextTick()
    expect(input().checked).toBe(true)
  })

  it('restores nothing once it is gone', async () => {
    const wrapper = mountComponent(Checkbox, { checked: true })
    const element = input()
    element.click()
    wrapper.unmount()
    await nextTick()
    expect(element.checked).toBe(false)
  })

  it('shows the indeterminate state on the input', async () => {
    const mixed = ref(true)
    mountThemed(() => h(Checkbox, { indeterminate: mixed.value, checked: true }))
    await nextTick()
    expect(input().indeterminate).toBe(true)
    expect(input().getAttribute('data-indeterminate')).toBe('true')
    mixed.value = false
    await nextTick()
    expect(input().indeterminate).toBe(false)
  })

  it('takes its icons as slots', () => {
    mountComponent(
      Checkbox,
      {},
      { icon: () => h('i', { class: 'off' }), checkedIcon: () => h('i', { class: 'on' }) }
    )
    expect(icon().querySelector('.cb-unchecked > i.off')).not.toBeNull()
    expect(icon().querySelector('.cb-checked > i.on')).not.toBeNull()
    expect(icon().querySelectorAll('svg')).toHaveLength(1)
  })

  it('takes its field from the FormControl and the Form around it', async () => {
    await expectFieldOfFormControl(() => h(Checkbox, null, () => 'Accept'), {
      id: 'terms',
      fullWidth: true,
    })
    expect(rulesOf(root())).toContain('width:100%')
    expect(rulesOf(icon())).toContain('font-size:var(--gild-icon-lg)')
    expect(rulesOf(must(label()))).toContain('color:var(--gild-text-primary)')
  })

  it('takes its own props over the field', async () => {
    mountThemed(() =>
      h(FormControl, { id: 'terms', color: 'error' }, () => [
        h(Checkbox, {
          id: 'own',
          color: 'success',
          name: 'terms',
          value: 'yes',
          'aria-describedby': 'mine',
        }),
        h(FormHelperText, null, () => 'Needed'),
      ])
    )
    await nextTick()
    expect(input().id).toBe('own')
    expect(input().name).toBe('terms')
    expect(input().value).toBe('yes')
    expect(input().getAttribute('aria-describedby')).toBe('mine')
    expect(css()).toMatch(
      /\.cb-checked,[^{]*\.cb-indeterminate\{color:var\(--gild-palette-success-main\)/
    )
  })

  it('puts data, aria and listeners on the input, and class, style props and style on the root', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.25 }, icon: { margin: 0 } })
    const onFocus = vi.fn()
    const themes = defineThemes(
      { light: darkTheme },
      { Checkbox: { styleOverrides: { label: { letterSpacing: 0 } } } }
    )
    mountComponent(
      Checkbox,
      {
        class: 'mine',
        style: sheet.own,
        mt: 2,
        'data-testid': 'box',
        onFocus,
        slotProps: {
          root: { className: 'slot' },
          input: { 'data-slot': 'input' },
          icon: { style: sheet.icon },
          label: { 'aria-hidden': true },
        },
      },
      { default: () => 'Accept' },
      themes.light
    )
    expectControlOverrides('box', onFocus)
    expect(rulesOf(root())).toContain('margin-top:var(--gild-space-2)')
    expect(rulesOf(must(label()))).toContain('letter-spacing:0')
  })
})
