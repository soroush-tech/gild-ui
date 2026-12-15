import { defineComponent, h, inject, nextTick, type PropType } from 'vue'
import { createTheme, darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { mountComponent, mountThemed, rulesOf } from '../testing/css'
import { Form } from '../Form'
import { FormControl } from './FormControl'
import { FormControlContext, type FormControlContextValue } from './FormControlContext'
import {
  useFormControl,
  type FormControlOverrides,
  type ResolvedFormControl,
} from './useFormControl'

// A field that shows what its control resolves for it, and the context it was given.
let resolved: ResolvedFormControl | undefined
let context: FormControlContextValue | undefined
const Field = defineComponent(
  function Field(props: { own?: FormControlOverrides }) {
    const state = useFormControl(() => props.own ?? {})
    const given = inject(FormControlContext, undefined)
    return () => {
      resolved = state.value
      context = given?.value
      return h('input', { id: state.value.id, 'aria-describedby': state.value['aria-describedby'] })
    }
  },
  { props: { own: { type: Object as PropType<FormControlOverrides>, default: undefined } } }
)

describe('FormControl', () => {
  beforeEach(() => {
    resolved = undefined
    context = undefined
  })

  it('is a column of its field, sized to its content', () => {
    const wrapper = mountComponent(
      FormControl,
      { 'data-testid': 'field' },
      { default: () => h(Field) }
    )
    const root = wrapper.find('[data-testid="field"]')
    expect(root.find('input').exists()).toBe(true)
    // The id is the context's, not an attribute of the root.
    expect(root.attributes('id')).toBeUndefined()
    const rules = rulesOf(root.element)
    expect(rules).toContain('display:flex')
    expect(rules).toContain('flex-direction:column')
    expect(rules).toContain('align-items:flex-start')
    expect(rules).not.toContain('width:100%')
  })

  it('fills its row when full width', () => {
    const root = mountComponent(FormControl, { 'data-testid': 'field', fullWidth: true }).find(
      '[data-testid="field"]'
    )
    const rules = rulesOf(root.element)
    expect(rules).toContain('width:100%')
    expect(rules).toContain('align-items:stretch')
  })

  it('gives its field its state and its ids', () => {
    mountComponent(
      FormControl,
      {
        id: 'email',
        error: true,
        disabled: true,
        required: true,
        size: 'lg',
        'full-width': true,
        color: 'secondary',
        textColor: 'secondary',
      },
      { default: () => h(Field) }
    )
    expect(resolved).toEqual({
      id: 'email',
      error: true,
      disabled: true,
      required: true,
      size: 'lg',
      fullWidth: true,
      color: 'secondary',
      textColor: 'secondary',
      'aria-describedby': undefined,
      labelId: undefined,
    })
    expect(context).toMatchObject({
      id: 'email',
      helperId: 'email-helper',
      labelId: 'email-label',
      registeredLabelId: null,
      hasHelperText: false,
    })
  })

  it('makes an id of its own when it is not given one', () => {
    mountComponent(FormControl, {}, { default: () => h(Field) })
    expect(resolved?.id).toEqual(expect.any(String))
    expect(context?.helperId).toBe(`${resolved?.id}-helper`)
  })

  it('points the control at its helper text and its label while they are rendered', async () => {
    const wrapper = mountComponent(FormControl, { id: 'email' }, { default: () => h(Field) })
    context?.setHasHelperText(true)
    context?.setLabelId('email-label')
    await nextTick()
    expect(resolved).toMatchObject({ 'aria-describedby': 'email-helper', labelId: 'email-label' })
    expect(wrapper.find('input').attributes('aria-describedby')).toBe('email-helper')
    context?.setHasHelperText(false)
    context?.setLabelId(null)
    await nextTick()
    expect(resolved).toMatchObject({ 'aria-describedby': undefined, labelId: undefined })
  })

  it('wins over the form, and loses to the control own props', () => {
    mountThemed(() =>
      h(Form, { size: 'sm', disabled: true, color: 'secondary' }, () =>
        h(FormControl, { size: 'lg', error: true }, () =>
          h(Field, { own: { error: false, color: 'primary' } })
        )
      )
    )
    expect(resolved).toMatchObject({
      size: 'lg',
      disabled: true,
      error: false,
      color: 'primary',
    })
  })

  it('takes the defaults of the theme, with no control around', () => {
    mountThemed(() => h(Field), createTheme(darkTheme, { defaults: { size: 'sm' } }))
    expect(resolved).toMatchObject({ id: undefined, size: 'sm', disabled: false })
  })

  it('takes a class, a style, its attributes and the theme', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.5 } })
    const themes = defineThemes(
      { light: darkTheme },
      { FormControl: { styleOverrides: { root: { color: 'red' } } } }
    )
    const root = mountComponent(
      FormControl,
      { class: 'mine', style: sheet.own, 'data-testid': 'field', m: 2 },
      {},
      themes.light
    ).find('[data-testid="field"]')
    expect(root.classes()).toContain('mine')
    const rules = rulesOf(root.element)
    expect(rules).toContain('opacity:0.5')
    expect(rules).toContain('color:red')
    expect(rules).toContain('margin:var(--gild-space-2)')
  })
})
