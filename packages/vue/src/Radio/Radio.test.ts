import { h, nextTick, ref } from 'vue'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { getStyleCache } from '../engine'
import { mountComponent, mountThemed, must, rulesOf } from '../testing/css'
import { Form } from '../Form'
import { FormControl } from '../FormControl'
import { FormHelperText } from '../FormHelperText'
import { expectControlOverrides } from '../testing/selectionControl'
import { Radio } from './Radio'

const inputs = () => Array.from(document.querySelectorAll('input'))
const input = () => must(document.querySelector('input'))
const root = () => must(document.querySelector('label'))
const icon = () => must(document.querySelector('label > span'))
const label = () => document.querySelector('label > span:last-child')

describe('Radio', () => {
  it('is a label around a hidden radio input, its two icons and its label', () => {
    mountComponent(Radio, { name: 'fruit', value: 'apple' }, { default: () => 'Apple' })
    expect(input().type).toBe('radio')
    expect(input().name).toBe('fruit')
    expect(input().value).toBe('apple')
    expect(input().checked).toBe(false)
    expect(Array.from(icon().children, (span) => span.className)).toEqual([
      'rb-unchecked',
      'rb-checked',
    ])
    expect(icon().querySelectorAll('circle')).toHaveLength(3)
    expect(label()?.textContent).toBe('Apple')
    // Unchecked in the controls' track; chosen in the palette's.
    expect(getStyleCache().extract().css).toContain('.rb-unchecked{color:var(--gild-control-track)')
    expect(getStyleCache().extract().css).toContain(
      '.rb-checked{color:var(--gild-palette-default-main)'
    )
    expect(rulesOf(icon())).toContain('font-size:var(--gild-icon-md)')
    expect(getStyleCache().extract().css).toContain(
      'input:checked ~ span > .rb-unchecked{display:none'
    )
  })

  it("takes its color from the theme's defaultProps when it has none", () => {
    mountComponent(
      Radio,
      { name: 'fruit', value: 'fig' },
      {},
      {
        ...darkTheme,
        components: { Radio: { defaultProps: { color: 'info' } } },
      }
    )
    expect(getStyleCache().extract().css).toContain(
      '.rb-checked{color:var(--gild-palette-info-main)'
    )
  })

  it('has no label without a default slot, and takes its icons as slots', () => {
    mountComponent(
      Radio,
      {},
      { icon: () => h('i', { class: 'off' }), checkedIcon: () => h('i', { class: 'on' }) }
    )
    expect(document.querySelectorAll('label > span')).toHaveLength(1)
    expect(icon().querySelector('.rb-unchecked > i.off')).not.toBeNull()
    expect(icon().querySelector('.rb-checked > i.on')).not.toBeNull()
  })

  it('is chosen by the browser alone, and tells of it', async () => {
    const onChange = vi.fn()
    const onUpdate = vi.fn()
    mountComponent(Radio, { value: 'a', onChange, 'onUpdate:modelValue': onUpdate })
    input().click()
    await nextTick()
    expect(input().checked).toBe(true)
    expect(onUpdate).toHaveBeenCalledWith('a')
    expect(onChange.mock.calls[0][0]).toBeInstanceOf(Event)
  })

  it('holds the value of its group with v-model', async () => {
    const fruit = ref('apple')
    const radio = (value: string) =>
      h(Radio, {
        name: 'fruit',
        value,
        modelValue: fruit.value,
        'onUpdate:modelValue': (next?: unknown) => {
          fruit.value = String(next)
        },
      })
    mountThemed(() => [radio('apple'), radio('pear')])
    expect(inputs().map((each) => each.checked)).toEqual([true, false])
    inputs()[1].click()
    await nextTick()
    expect(fruit.value).toBe('pear')
    expect(inputs().map((each) => each.checked)).toEqual([false, true])
    fruit.value = 'apple'
    await nextTick()
    expect(inputs().map((each) => each.checked)).toEqual([true, false])
  })

  it('stays as checked says when the app does not change it', async () => {
    mountComponent(Radio, { checked: false, value: 'a' })
    input().click()
    expect(input().checked).toBe(true)
    await nextTick()
    expect(input().checked).toBe(false)
  })

  it('takes its field from the FormControl and the Form around it', async () => {
    mountThemed(() =>
      h(Form, { textColor: 'primary', size: 'sm' }, () =>
        h(FormControl, { id: 'fruit', disabled: true, required: true }, () => [
          h(Radio, null, () => 'Apple'),
          h(FormHelperText, null, () => 'Pick one'),
        ])
      )
    )
    await nextTick()
    expect(input().id).toBe('fruit')
    expect(input().disabled).toBe(true)
    expect(input().required).toBe(true)
    expect(input().getAttribute('aria-describedby')).toBe('fruit-helper')
    expect(rulesOf(root())).toContain('opacity:0.5')
    expect(rulesOf(icon())).toContain('font-size:var(--gild-icon-sm)')
    expect(rulesOf(must(label()))).toContain('color:var(--gild-text-primary)')
  })

  it('takes aria-describedby from itself, then inputProps, then the field', async () => {
    const field = (props: Record<string, unknown>) =>
      h(FormControl, { id: 'fruit', color: 'error' }, () => [
        h(Radio, props),
        h(FormHelperText, null, () => 'Pick one'),
      ])
    mountThemed(() =>
      field({
        inputProps: { 'aria-describedby': 'props', tabindex: -1, class: 'own-input' },
        color: 'success',
      })
    )
    await nextTick()
    expect(input().getAttribute('aria-describedby')).toBe('props')
    expect(input().tabIndex).toBe(-1)
    expect(input().classList).toContain('own-input')
    expect(getStyleCache().extract().css).toContain(
      '.rb-checked{color:var(--gild-palette-success-main)'
    )
    document.body.innerHTML = ''
    mountThemed(() =>
      field({ inputProps: { 'aria-describedby': 'props' }, 'aria-describedby': 'own' })
    )
    await nextTick()
    expect(input().getAttribute('aria-describedby')).toBe('own')
  })

  it('puts data, aria and listeners on the input, and class, style props and style on the root', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.25 } })
    const onFocus = vi.fn()
    const themes = defineThemes(
      { light: darkTheme },
      { Radio: { styleOverrides: { icon: { margin: 0 } } } }
    )
    mountComponent(
      Radio,
      {
        class: 'mine',
        style: sheet.own,
        ml: 1,
        'data-testid': 'radio',
        onFocus,
        slotProps: {
          root: { className: 'slot' },
          input: { 'data-slot': 'input' },
          label: { 'aria-hidden': true },
        },
      },
      { default: () => 'Apple' },
      themes.light
    )
    expectControlOverrides('radio', onFocus)
    expect(rulesOf(root())).toContain('margin-left:var(--gild-space-1)')
  })
})
