import { defineComponent, h, nextTick, ref } from 'vue'
import { darkTheme, createTheme, defineThemes } from '@gild-ui/core/theme'
import { mount } from '@vue/test-utils'
import { StyleSheet, type ThemeComponents } from '..'
import { mountComponent, mountThemed, must, rulesOf } from '../testing/css'
import { Form } from '../Form'
import { FormControl } from '../FormControl'
import { FormHelperText } from '../FormHelperText'
import { TextInput } from './TextInput'
import { TextAreaAutoResize } from './TextAreaAutoResize'

const sheet = StyleSheet.create({ own: { color: 'red' } })

describe('TextInput', () => {
  it('renders a field with an input, one character wide', () => {
    const wrapper = mountComponent(TextInput, { placeholder: 'p', name: 'n', id: 'i' })
    const root = wrapper.find('div')
    const input = root.find('input')
    expect(input.attributes()).toMatchObject({
      type: 'text',
      size: '1',
      placeholder: 'p',
      name: 'n',
      id: 'i',
    })
    expect(input.attributes('disabled')).toBeUndefined()
    expect(input.attributes('required')).toBeUndefined()
  })

  it("draws its field on the controls' paper", () => {
    const root = mountComponent(TextInput, { variant: 'outlined' }).find('div')
    expect(rulesOf(root.element)).toContain('background-color:var(--gild-control-paper)')
  })

  it('passes the native attributes to the input', () => {
    const input = mountComponent(TextInput, {
      autoComplete: 'off',
      autoFocus: true,
      readOnly: true,
      required: true,
      disabled: true,
      type: 'email',
      inputSize: 12,
    }).find('input')
    expect(input.attributes()).toMatchObject({
      autocomplete: 'off',
      autofocus: '',
      readonly: '',
      required: '',
      disabled: '',
      type: 'email',
      size: '12',
    })
  })

  it('reads a bare boolean attribute as true', () => {
    const wrapper = mountComponent(TextInput, { required: '', readOnly: '', fullWidth: '' })
    expect(wrapper.find('input').attributes('required')).toBeDefined()
    expect(rulesOf(wrapper.find('div').element)).toContain('width:100%')
  })

  it('shows its value, or the modelValue before it', () => {
    expect(mountComponent(TextInput, { value: 'v' }).find('input').element.value).toBe('v')
    expect(mountComponent(TextInput, { modelValue: 'm' }).find('input').element.value).toBe('m')
    expect(
      mountComponent(TextInput, { value: 'v', modelValue: 'm' }).find('input').element.value
    ).toBe('m')
  })

  describe('events', () => {
    it('emits change on every edit, like the onChange of React', async () => {
      const onChange = vi.fn()
      const input = mountComponent(TextInput, { onChange }).find('input')
      await input.setValue('a')
      await input.setValue('ab')
      expect(onChange).toHaveBeenCalledTimes(2)
      expect(onChange.mock.calls[1][0]).toBeInstanceOf(Event)
    })

    it('supports v-model', async () => {
      const model = ref('start')
      const wrapper = mountThemed(() =>
        h(TextInput, {
          modelValue: model.value,
          'onUpdate:modelValue': (value: string) => (model.value = value),
        })
      )
      const input = wrapper.find('input')
      expect(input.element.value).toBe('start')
      await input.setValue('typed')
      expect(model.value).toBe('typed')
      model.value = 'set'
      await nextTick()
      expect(input.element.value).toBe('set')
    })

    it('supports value with a listener', async () => {
      const value = ref('a')
      const wrapper = mountThemed(() =>
        h(TextInput, {
          value: value.value,
          onChange: (event: Event) => {
            if (event.target instanceof HTMLInputElement) value.value = event.target.value
          },
        })
      )
      await wrapper.find('input').setValue('b')
      expect(value.value).toBe('b')
    })

    it('emits an empty value for a field that has none', async () => {
      const onUpdate = vi.fn()
      const wrapper = mountComponent(TextInput, {
        inputComponent: 'div',
        'onUpdate:modelValue': onUpdate,
      })
      wrapper.find('div').element.children[0].dispatchEvent(new Event('input'))
      const meter = mountComponent(TextInput, {
        inputComponent: 'progress',
        'onUpdate:modelValue': onUpdate,
      })
      meter.find('progress').element.dispatchEvent(new Event('input'))
      expect(onUpdate.mock.calls).toEqual([[''], ['']])
    })

    it('keeps the placeholder and type of inputProps when no own one is given, and lets an own one win', () => {
      const attributesOf = (props: Record<string, unknown>) =>
        mountComponent(TextInput, props).find('input').attributes()
      const inputProps = { placeholder: 'Password', type: 'password' }
      expect(attributesOf({ inputProps })).toMatchObject(inputProps)
      expect(attributesOf({ inputProps, placeholder: 'Own', type: 'email' })).toMatchObject({
        placeholder: 'Own',
        type: 'email',
      })
    })

    it('passes the listeners of inputProps to the input', async () => {
      const onFocus = vi.fn()
      const input = mountComponent(TextInput, {
        inputProps: { onFocus, 'aria-describedby': 'help', maxlength: 3 },
      }).find('input')
      await input.trigger('focus')
      expect(onFocus).toHaveBeenCalledOnce()
      expect(input.attributes()).toMatchObject({ 'aria-describedby': 'help', maxlength: '3' })
    })
  })

  describe('looks', () => {
    it('has the variants, colors and sizes of the theme', () => {
      const rules = (props: Record<string, unknown>) =>
        rulesOf(mountComponent(TextInput, props).find('div').element)
      expect(rules({})).toContain('border-style:none')
      expect(rules({ variant: 'outlined' })).toContain('border-style:solid')
      expect(rules({ variant: 'underline' })).toContain('border-bottom-style:solid')
      expect(rules({ variant: 'text' })).toContain('border-style:none')
      expect(rules({ color: 'secondary' })).toContain('var(--gild-palette-secondary-light)')
      expect(rules({ color: 'secondary' })).toContain('var(--gild-palette-secondary-main)')
      expect(rules({ error: true })).toContain('border-color:var(--gild-palette-error-main)')
      expect(rules({ textColor: 'primary' })).toContain('color:var(--gild-text-primary)')
      expect(rules({})).toContain('color:var(--gild-palette-primary-main)')
      expect(rules({ borderRadius: 'md' })).toContain('border-radius:var(--gild-radii-md)')
      expect(rules({ variant: 'underline', borderRadius: 'md' })).not.toContain('radii-md')
      expect(rules({ variant: 'text', borderRadius: 'md' })).not.toContain('radii-md')
      const small = rulesOf(mountComponent(TextInput, { size: 'sm' }).find('input').element)
      const large = rulesOf(mountComponent(TextInput, { size: 'lg' }).find('input').element)
      expect(small).not.toBe(large)
    })

    it('fills its row, or is disabled', () => {
      const full = rulesOf(mountComponent(TextInput, { fullWidth: true }).find('div').element)
      expect(full).toContain('width:100%')
      expect(full).toContain('display:flex')
      const disabled = rulesOf(mountComponent(TextInput, { disabled: true }).find('div').element)
      expect(disabled).toContain('opacity:0.5')
      expect(disabled).toContain('pointer-events:none')
      expect(rulesOf(mountComponent(TextInput).find('div').element)).not.toContain('opacity:0.5')
    })

    it('takes the space and layout props on the root, in the order given', () => {
      const element = mountComponent(TextInput, { m: 2, width: '50%', maxWidth: 400 }).find(
        'div'
      ).element
      expect(rulesOf(element)).toContain('margin:var(--gild-space-2)')
      expect(rulesOf(element)).toContain('width:50%')
      expect(rulesOf(element)).toContain('max-width:400px')
      expect(Array.from(element.attributes).map(({ name }) => name)).toEqual(['class'])
    })

    it('takes the defaults of the theme', () => {
      const theme = createTheme(darkTheme, {
        defaults: {
          size: 'sm',
          color: 'secondary',
          inputVariant: 'outlined',
          inputMinWidth: '5rem',
        },
      })
      const wrapper = mountComponent(TextInput, {}, {}, theme)
      const rules = rulesOf(wrapper.find('div').element)
      expect(rules).toContain('border-style:solid')
      expect(rules).toContain('var(--gild-palette-secondary-main)')
      expect(rules).toContain('min-width:5rem')
    })
  })

  describe('textarea', () => {
    it('is an input for one row and a textarea for more', () => {
      expect(mountComponent(TextInput, { rows: 1 }).find('input').exists()).toBe(true)
      const wrapper = mountComponent(TextInput, { rows: 3, value: 'v' })
      const textarea = wrapper.find('textarea')
      expect(wrapper.find('input').exists()).toBe(false)
      expect(textarea.attributes()).toMatchObject({ rows: '3', cols: '1' })
      expect(textarea.attributes('type')).toBeUndefined()
      expect(textarea.element.value).toBe('v')
    })

    it('is a textarea with multiline', () => {
      const wrapper = mountComponent(TextInput, { multiline: true })
      expect(wrapper.find('textarea').attributes('rows')).toBeUndefined()
    })

    it('stays an input for another type', () => {
      expect(
        mountComponent(TextInput, { multiline: true, type: 'password' }).find('input').exists()
      ).toBe(true)
    })

    it('does not scroll sideways or resize by hand', () => {
      const rules = rulesOf(mountComponent(TextInput, { rows: 2 }).find('textarea').element)
      expect(rules).toContain('resize:none')
    })
  })

  describe('resize', () => {
    const metrics = (scrollHeight: number, lineHeight = '20px') => {
      const style = document.createElement('div').style
      style.lineHeight = lineHeight
      style.fontSize = '10px'
      style.paddingTop = '2px'
      style.paddingBottom = '2px'
      vi.spyOn(window, 'getComputedStyle').mockReturnValue(style)
      return vi
        .spyOn(HTMLTextAreaElement.prototype, 'scrollHeight', 'get')
        .mockReturnValue(scrollHeight)
    }

    afterEach(() => vi.restoreAllMocks())

    it('grows with its content', () => {
      metrics(100)
      const textarea = mountComponent(TextInput, { resize: true }).find('textarea')
      expect(textarea.element.style.height).toBe('100px')
      expect(textarea.element.style.overflow).toBe('hidden')
      expect(textarea.attributes('cols')).toBe('1')
    })

    it('stays between its minimum and its maximum rows', () => {
      metrics(100)
      expect(
        mountComponent(TextInput, { resize: true, minRows: 10 }).find('textarea').element.style
          .height
      ).toBe('204px')
      const limited = mountComponent(TextInput, { resize: true, maxRows: 2 }).find(
        'textarea'
      ).element
      expect(limited.style.height).toBe('44px')
      expect(limited.style.overflow).toBe('auto')
    })

    it('takes rows as the minimum', () => {
      metrics(10)
      const textarea = mountComponent(TextInput, { resize: true, rows: 5 }).find('textarea')
      expect(textarea.element.style.height).toBe('104px')
      expect(textarea.attributes('rows')).toBe('5')
    })

    it('reads the line height from the font when the style has none', () => {
      metrics(10, '')
      const textarea = mountComponent(TextInput, { resize: true, minRows: 2 }).find('textarea')
      expect(textarea.element.style.height).toBe('28px')
    })

    it('fits again when the value or the limits change, and as it is typed in', async () => {
      const spy = metrics(40)
      const value = ref('a')
      const wrapper = mountThemed(() => h(TextInput, { resize: true, value: value.value }))
      const textarea = wrapper.find('textarea')
      expect(textarea.element.style.height).toBe('40px')
      spy.mockReturnValue(60)
      value.value = 'a\nb'
      await nextTick()
      await nextTick()
      expect(textarea.element.style.height).toBe('60px')
      spy.mockReturnValue(80)
      await textarea.setValue('typed')
      expect(textarea.element.style.height).toBe('80px')
    })

    it('works with no listener of its own', async () => {
      metrics(30)
      const standalone = mount(TextAreaAutoResize, { props: { value: 'x' } })
      await standalone.find('textarea').trigger('input')
      expect(standalone.find('textarea').element.style.height).toBe('30px')
    })
  })

  describe('components', () => {
    it('takes another root', () => {
      const wrapper = mountComponent(TextInput, { components: { Root: 'section' } })
      expect(wrapper.find('section input').exists()).toBe(true)
    })

    it('takes another component for the input, with the size of the field', () => {
      const Custom = defineComponent(
        (_: object, { attrs }) =>
          () =>
            h('input', { ...attrs, 'data-custom': 'yes' })
      )
      const input = mountComponent(TextInput, {
        components: { Input: Custom },
        inputSize: 4,
        placeholder: 'p',
      }).find('input')
      expect(input.attributes()).toMatchObject({
        'data-custom': 'yes',
        placeholder: 'p',
        size: '4',
      })
      const own = mountComponent(TextInput, { inputComponent: Custom }).find('input')
      expect(own.attributes('data-custom')).toBe('yes')
      expect(own.attributes('size')).toBeUndefined()
    })

    it('prefers inputComponent to components.Input', () => {
      const wrapper = mountComponent(TextInput, {
        inputComponent: 'textarea',
        components: { Input: 'input' },
      })
      expect(wrapper.find('textarea').exists()).toBe(true)
    })
  })

  describe('class, style and slots', () => {
    it('merges the classes, the style and the slotProps of the root', () => {
      const wrapper = mountComponent(TextInput, {
        class: 'a',
        classes: { root: 'r', input: 'i' },
        style: sheet.own,
        slotProps: {
          root: { className: 'slot-root', 'data-slot': 'root' },
          input: { className: 'slot-input', 'aria-label': 'field' },
        },
        'data-testid': 't',
        'aria-description': 'd',
      })
      const root = wrapper.find('div')
      expect(root.classes()).toEqual(expect.arrayContaining(['a', 'r', 'slot-root']))
      expect(root.attributes()).toMatchObject({ 'data-slot': 'root' })
      expect(root.attributes('data-testid')).toBeUndefined()
      expect(rulesOf(root.element)).toContain('color:red')
      const input = wrapper.find('input')
      expect(input.classes()).toEqual(expect.arrayContaining(['i', 'slot-input']))
      expect(input.attributes()).toMatchObject({
        'aria-label': 'field',
        'data-testid': 't',
        'aria-description': 'd',
      })
    })

    it('keeps the class of inputProps, and lets an own aria-* or data-* attribute win over it', () => {
      const wrapper = mountComponent(TextInput, {
        inputProps: { class: 'own-input', 'aria-describedby': 'input' },
        classes: { input: 'i' },
        'aria-describedby': 'own',
      })
      const input = wrapper.find('input')
      expect(input.classes()).toEqual(expect.arrayContaining(['own-input', 'i']))
      expect(input.attributes('aria-describedby')).toBe('own')
    })

    it('styles the slots from theme.components.TextInput', () => {
      const themes = defineThemes({ light: darkTheme }, {
        TextInput: {
          styleOverrides: { root: { opacity: 0.9 }, input: { opacity: 0.8 } },
        },
      } satisfies ThemeComponents)
      const wrapper = mountComponent(TextInput, { rows: 2 }, {}, themes.light)
      expect(rulesOf(wrapper.find('div').element)).toContain('opacity:0.9')
      expect(rulesOf(wrapper.find('textarea').element)).toContain('opacity:0.8')
    })
  })

  describe('in a FormControl', () => {
    it('takes the id and the state of its field, and is described by its helper text', async () => {
      const wrapper = mountThemed(() =>
        h(
          FormControl,
          { id: 'email', error: true, disabled: true, required: true, fullWidth: true },
          () => [h(TextInput), h(FormHelperText, null, () => 'Help')]
        )
      )
      await nextTick()
      const input = wrapper.find('input')
      expect(input.attributes()).toMatchObject({
        id: 'email',
        'aria-describedby': 'email-helper',
      })
      expect(input.attributes('disabled')).toBeDefined()
      expect(input.attributes('required')).toBeDefined()
      const rules = rulesOf(must(input.element.parentElement))
      expect(rules).toContain('width:100%')
      expect(rules).toContain('border-color:var(--gild-palette-error-main)')
    })

    it('takes the size and colors of the form, and its own props win', () => {
      const wrapper = mountThemed(() =>
        h(Form, { size: 'lg', color: 'secondary', disabled: true }, () =>
          h(FormControl, null, () =>
            h(TextInput, { id: 'own', disabled: false, 'aria-describedby': 'mine' })
          )
        )
      )
      const input = wrapper.find('input')
      expect(input.attributes('id')).toBe('own')
      expect(input.attributes('disabled')).toBeUndefined()
      expect(input.attributes('aria-describedby')).toBe('mine')
      const large = mountComponent(TextInput, { size: 'lg' }).find('input')
      expect(rulesOf(input.element)).toBe(rulesOf(large.element))
      expect(rulesOf(must(input.element.parentElement))).toContain(
        'border-color:var(--gild-palette-secondary-light)'
      )
    })
  })
})
