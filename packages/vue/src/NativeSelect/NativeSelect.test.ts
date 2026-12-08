import { h, nextTick, ref } from 'vue'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { mountComponent, mountThemed, must, rulesOf } from '../testing/css'
import { Form } from '../Form'
import { FormControl } from '../FormControl'
import { FormHelperText } from '../FormHelperText'
import { NativeSelect } from '.'

const options = [
  { label: 'Ten', value: 10 },
  { label: 'Web', value: 'web' },
]
const select = () => must(document.querySelector('select'))
const frame = () => must(select().parentElement)
const choose = async (value: string) => {
  select().value = value
  select().dispatchEvent(new Event('change'))
  await nextTick()
}

describe('NativeSelect', () => {
  it('is a native select of its options in a frame, with a dropdown icon', () => {
    mountComponent(NativeSelect, { options })
    const children = Array.from(select().querySelectorAll('option'))
    expect(children.map((option) => [option.value, option.textContent])).toEqual([
      ['10', 'Ten'],
      ['web', 'Web'],
    ])
    expect(frame().querySelector('svg')).not.toBeNull()
    expect(rulesOf(frame())).toContain('display:inline-flex')
    expect(rulesOf(select())).toContain('appearance:none')
    expect(select().disabled).toBe(false)
    expect(select().required).toBe(false)
  })

  it('shows a placeholder while nothing is chosen, and marks the chosen option', () => {
    mountComponent(NativeSelect, { options, placeholder: 'Pick' })
    const placeholder = must(select().querySelector('option'))
    expect(placeholder.textContent).toBe('Pick')
    expect(placeholder.disabled).toBe(true)
    expect(placeholder.hidden).toBe(true)
    expect(select().value).toBe('')
    document.body.innerHTML = ''
    mountComponent(NativeSelect, { options, defaultValue: 'web' })
    expect(select().value).toBe('web')
  })

  it('emits the original value of the chosen option, a number staying a number, and keeps it', async () => {
    const wrapper = mountComponent(NativeSelect, { options })
    await choose('10')
    const input = wrapper.findComponent(NativeSelect)
    expect(input.emitted('change')).toEqual([[10]])
    expect(input.emitted('update:modelValue')).toEqual([[10]])
    expect(select().value).toBe('10')
  })

  it('follows v-model, and value', async () => {
    const model = ref<string | number>('web')
    mountThemed(() =>
      h(NativeSelect, {
        options,
        modelValue: model.value,
        'onUpdate:modelValue': (value: string | number) => (model.value = value),
      })
    )
    expect(select().value).toBe('web')
    await choose('10')
    expect(model.value).toBe(10)
    model.value = 'web'
    await nextTick()
    expect(select().value).toBe('web')
    document.body.innerHTML = ''
    mountComponent(NativeSelect, { options, value: 10 })
    expect(select().value).toBe('10')
  })

  it('puts aria and data attributes on the select, over its selectProps, and class, style and style props on the frame', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.7 } })
    mountComponent(NativeSelect, {
      options,
      id: 's',
      name: 'platform',
      'aria-label': 'Platform',
      'aria-describedby': 'own',
      'data-testid': 'select',
      selectProps: { 'aria-describedby': 'props', class: 'inner', autofocus: true },
      class: 'mine',
      style: sheet.own,
      m: 2,
      width: 300,
      borderRadius: 'md',
      bg: 'paper',
      textColor: 'secondary',
      variant: 'outlined',
      slotProps: { select: { className: 'slot' }, icon: { className: 'glyph' } },
      iconProps: { class: 'icon' },
    })
    expect(select().getAttribute('aria-label')).toBe('Platform')
    expect(select().getAttribute('aria-describedby')).toBe('own')
    expect(select().dataset.testid).toBe('select')
    expect(select().id).toBe('s')
    expect(select().name).toBe('platform')
    expect(select().classList).toContain('inner')
    expect(select().classList).toContain('slot')
    expect(frame().classList).toContain('mine')
    const rules = rulesOf(frame())
    expect(rules).toContain('opacity:0.7')
    expect(rules).toContain('margin:var(--gild-space-2)')
    expect(rules).toContain('width:300px')
    expect(rules).toContain('border-radius:var(--gild-radii-md)')
    expect(rulesOf(select())).toContain('color:var(--gild-text-secondary)')
    const icon = must(frame().querySelector('svg'))
    expect(icon.classList).toContain('icon')
    expect(icon.classList).toContain('glyph')
  })

  it('takes the describing selectProps when it has no aria-describedby of its own', () => {
    mountComponent(NativeSelect, { options, selectProps: { 'aria-describedby': 'props' } })
    expect(select().getAttribute('aria-describedby')).toBe('props')
  })

  it('draws the icon it is named', () => {
    mountComponent(NativeSelect, { options, iconName: 'expand_less' })
    const other = mountComponent(NativeSelect, { options }).element
    expect(frame().querySelector('path')?.getAttribute('d')).not.toBe(
      other.querySelector('path')?.getAttribute('d')
    )
  })

  it('is disabled, required, in error and full width by its props', () => {
    mountComponent(NativeSelect, {
      options,
      disabled: true,
      required: true,
      error: true,
      fullWidth: true,
    })
    expect(select().disabled).toBe(true)
    expect(select().required).toBe(true)
    const rules = rulesOf(frame())
    expect(rules).toContain('border-color:var(--gild-palette-error-main)')
    expect(rules).toContain('width:100%')
    expect(rules).toContain('opacity:0.5')
  })

  describe('in a FormControl', () => {
    it('takes the id and the state of its field, and is described by its helper text', async () => {
      mountThemed(() =>
        h(FormControl, { id: 'platform', error: true, required: true }, () => [
          h(NativeSelect, { options }),
          h(FormHelperText, null, () => 'Help'),
        ])
      )
      await nextTick()
      expect(select().id).toBe('platform')
      expect(select().required).toBe(true)
      expect(select().getAttribute('aria-describedby')).toBe('platform-helper')
      expect(rulesOf(frame())).toContain('border-color:var(--gild-palette-error-main)')
    })

    it('takes the size, color and disabled state of the form, its own props winning', () => {
      mountThemed(() =>
        h(Form, { size: 'lg', color: 'secondary', disabled: true }, () =>
          h(FormControl, null, () => h(NativeSelect, { options, disabled: false }))
        )
      )
      expect(select().disabled).toBe(false)
      expect(rulesOf(frame())).toContain('border-color:var(--gild-palette-secondary-light)')
      const large = rulesOf(select())
      document.body.innerHTML = ''
      mountComponent(NativeSelect, { options, size: 'lg', color: 'secondary' })
      expect(rulesOf(select())).toBe(large)
    })
  })

  it('styles its slots from theme.components.NativeSelect', () => {
    const themes = defineThemes(
      { light: darkTheme },
      {
        NativeSelect: {
          styleOverrides: {
            root: { opacity: 0.9 },
            select: { opacity: 0.8 },
            icon: { opacity: 0.7 },
          },
        },
      }
    )
    mountComponent(NativeSelect, { options }, {}, themes.light)
    expect(rulesOf(frame())).toContain('opacity:0.9')
    expect(rulesOf(select())).toContain('opacity:0.8')
    expect(rulesOf(must(frame().querySelector('svg')))).toContain('opacity:0.7')
  })
})
