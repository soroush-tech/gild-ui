import { defineComponent, h, nextTick, ref } from 'vue'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { mountComponent, mountThemed, must, rulesOf } from '../testing/css'
import { Form } from '../Form'
import { FormControl, useFormControl } from '../FormControl'
import { FormLabel } from './FormLabel'

const label = () => must(document.querySelector('label'))

describe('FormLabel', () => {
  it('is a block label in the body2 variant, alone', () => {
    mountComponent(FormLabel, {}, { default: () => 'Email' })
    expect(label().textContent).toBe('Email')
    expect(label().hasAttribute('for')).toBe(false)
    const rules = rulesOf(label())
    expect(rules).toContain('display:block')
    expect(rules).toContain('margin-bottom:var(--gild-space-0-5)')
  })

  it('labels the control of its field, with its id, and marks a required field', () => {
    mountThemed(() =>
      h(FormControl, { id: 'email', required: true }, () => h(FormLabel, null, () => 'Email'))
    )
    expect(label().getAttribute('for')).toBe('email')
    expect(label().id).toBe('email-label')
    expect(label().textContent).toBe('Email *')
  })

  it('takes its own for, id, required and color over the field and the form', () => {
    mountThemed(() =>
      h(Form, { textColor: 'primary' }, () =>
        h(FormControl, { id: 'email', required: true, textColor: 'secondary' }, () =>
          h(FormLabel, { for: 'other', id: 'own', required: false, color: 'error' }, () => 'Email')
        )
      )
    )
    expect(label().getAttribute('for')).toBe('other')
    expect(label().id).toBe('own')
    expect(label().textContent).toBe('Email')
    expect(rulesOf(label())).toContain('color:var(--gild-text-error)')
    document.body.innerHTML = ''
    mountComponent(FormLabel, { htmlFor: 'web' }, { default: () => 'Email' })
    expect(label().getAttribute('for')).toBe('web')
  })

  it('takes the text color of the field, then of the form', () => {
    mountThemed(() => h(Form, { textColor: 'primary' }, () => h(FormLabel, null, () => 'Email')))
    expect(rulesOf(label())).toContain('color:var(--gild-text-primary)')
  })

  it('names a group control while it is rendered', async () => {
    let labelId: () => string | undefined = () => undefined
    const Group = defineComponent(function Group() {
      const state = useFormControl()
      labelId = () => state.value.labelId
      return () => null
    })
    const shown = ref(true)
    const own = ref<string | undefined>(undefined)
    mountThemed(() =>
      h(FormControl, { id: 'rating' }, () => [
        shown.value ? h(FormLabel, { id: own.value }, () => 'Rating') : null,
        h(Group),
      ])
    )
    await nextTick()
    expect(labelId()).toBe('rating-label')
    own.value = 'mine'
    await nextTick()
    await nextTick()
    expect(labelId()).toBe('mine')
    shown.value = false
    await nextTick()
    await nextTick()
    expect(labelId()).toBeUndefined()
  })

  it('registers nothing without an id, and unmounts quietly alone', () => {
    const wrapper = mountComponent(FormLabel, {}, { default: () => 'Email' })
    wrapper.unmount()
    expect(document.querySelector('label')).toBeNull()
  })

  it('takes a class, a style, Typography props and the theme', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.5 } })
    const themes = defineThemes(
      { light: darkTheme },
      { FormLabel: { styleOverrides: { root: { color: 'red' } } } }
    )
    mountComponent(
      FormLabel,
      { class: 'mine', style: sheet.own, variant: 'h6', 'data-testid': 'label' },
      { default: () => 'Email' },
      themes.light
    )
    expect(label().classList).toContain('mine')
    expect(label().getAttribute('data-testid')).toBe('label')
    const rules = rulesOf(label())
    expect(rules).toContain('opacity:0.5')
    expect(rules).toContain('color:red')
  })
})
