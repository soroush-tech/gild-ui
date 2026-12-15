import { defineComponent, h, nextTick, ref } from 'vue'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { mountComponent, mountThemed, must, rulesOf } from '../testing/css'
import { Form } from '../Form'
import { FormControl, useFormControl } from '../FormControl'
import { FormHelperText } from './FormHelperText'

const text = () => must(document.querySelector('p'))

describe('FormHelperText', () => {
  it('is a caption paragraph in the secondary color, alone', () => {
    mountComponent(FormHelperText, {}, { default: () => 'Help' })
    expect(text().textContent).toBe('Help')
    expect(text().hasAttribute('role')).toBe(false)
    const rules = rulesOf(text())
    expect(rules).toContain('color:var(--gild-text-secondary)')
    expect(rules).toContain('margin-top:var(--gild-space-0-5)')
  })

  it('takes the id of its field, and the control points at it while it is rendered', async () => {
    let describedBy: () => string | undefined = () => undefined
    const Field = defineComponent(function Field() {
      const state = useFormControl()
      describedBy = () => state.value['aria-describedby']
      return () => null
    })
    const shown = ref(true)
    mountThemed(() =>
      h(FormControl, { id: 'email' }, () => [
        h(Field),
        shown.value ? h(FormHelperText, null, () => 'Help') : null,
      ])
    )
    await nextTick()
    expect(text().id).toBe('email-helper')
    expect(describedBy()).toBe('email-helper')
    shown.value = false
    await nextTick()
    await nextTick()
    expect(describedBy()).toBeUndefined()
  })

  it('is an announced error in the error color, for its field or by itself', () => {
    mountThemed(() =>
      h(FormControl, { error: true }, () => h(FormHelperText, { role: 'note' }, () => 'Bad'))
    )
    expect(text().getAttribute('role')).toBe('alert')
    expect(rulesOf(text())).toContain('color:var(--gild-text-error)')
    document.body.innerHTML = ''
    mountComponent(FormHelperText, { error: true, color: 'success' }, { default: () => 'Bad' })
    expect(rulesOf(text())).toContain('color:var(--gild-text-error)')
  })

  it('takes its own id, role and color, then the field, then the form', () => {
    mountThemed(() =>
      h(Form, { textColor: 'primary' }, () =>
        h(FormHelperText, { id: 'own', role: 'note', color: 'success' }, () => 'Help')
      )
    )
    expect(text().id).toBe('own')
    expect(text().getAttribute('role')).toBe('note')
    expect(rulesOf(text())).toContain('color:var(--gild-text-success)')
    document.body.innerHTML = ''
    mountThemed(() =>
      h(Form, { textColor: 'primary' }, () => h(FormHelperText, null, () => 'Help'))
    )
    expect(rulesOf(text())).toContain('color:var(--gild-text-primary)')
  })

  it('takes a class, a style, Typography props and the theme', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.5 } })
    const themes = defineThemes(
      { light: darkTheme },
      { FormHelperText: { styleOverrides: { root: { margin: 0 } } } }
    )
    mountComponent(
      FormHelperText,
      { class: 'mine', style: sheet.own, 'data-testid': 'help', align: 'center' },
      { default: () => 'Help' },
      themes.light
    )
    expect(text().classList).toContain('mine')
    expect(text().getAttribute('data-testid')).toBe('help')
    const rules = rulesOf(text())
    expect(rules).toContain('opacity:0.5')
    expect(rules).toContain('margin:0')
  })
})
