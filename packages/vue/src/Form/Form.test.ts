import { defineComponent, h, inject } from 'vue'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { mountComponent, rulesOf } from '../testing/css'
import { Form } from './Form'
import { FormContext, type FormContextValue } from './FormContext'

// A field that shows what the form gives it.
let given: FormContextValue | undefined
const Field = defineComponent(() => {
  const context = inject(FormContext)
  return () => {
    given = context?.value
    return h('input')
  }
})

describe('Form', () => {
  beforeEach(() => {
    given = undefined
  })

  it('renders a form with its fields', () => {
    const wrapper = mountComponent(Form, { id: 'f', novalidate: true }, { default: () => h(Field) })
    const form = wrapper.find('form')
    expect(form.attributes()).toMatchObject({ id: 'f', novalidate: '' })
    expect(form.find('input').exists()).toBe(true)
  })

  it('gives its fields its defaults', () => {
    mountComponent(
      Form,
      {
        size: 'lg',
        color: 'secondary',
        textColor: 'secondary',
        disabled: true,
        'full-width': true,
      },
      { default: () => h(Field) }
    )
    expect(given).toEqual({
      size: 'lg',
      color: 'secondary',
      textColor: 'secondary',
      disabled: true,
      fullWidth: true,
    })
  })

  it('gives no default it was not given', () => {
    mountComponent(Form, {}, { default: () => h(Field) })
    expect(given).toEqual({
      size: undefined,
      color: undefined,
      textColor: undefined,
      disabled: undefined,
      fullWidth: undefined,
    })
  })

  it("skips the browser validation for the web's `noValidate` too", () => {
    const form = mountComponent(Form, { noValidate: true }).find('form')
    expect(form.attributes('novalidate')).toBe('')
    expect(mountComponent(Form).find('form').attributes('novalidate')).toBeUndefined()
  })

  it('calls its submit listener', async () => {
    const onSubmit = vi.fn((event: Event) => event.preventDefault())
    const wrapper = mountComponent(Form, { onSubmit })
    await wrapper.find('form').trigger('submit')
    expect(onSubmit).toHaveBeenCalledOnce()
  })

  it('takes a class, a style and the theme', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.5 } })
    const themes = defineThemes(
      { light: darkTheme },
      { Form: { styleOverrides: { root: { color: 'red' } } } }
    )
    const form = mountComponent(Form, { class: 'mine', style: sheet.own }, {}, themes.light).find(
      'form'
    )
    expect(form.classes()).toContain('mine')
    expect(rulesOf(form.element)).toContain('opacity:0.5')
    expect(rulesOf(form.element)).toContain('color:red')
  })
})
