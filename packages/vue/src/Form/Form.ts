import { computed, defineComponent, h, provide, type SlotsType } from 'vue'
import { styled } from '../styled'
import { declare, flag, rootProps } from '../props'
import { FormContext } from './FormContext'
import type { FormProps, FormSlots } from './Form.types'

// Named styled root - the `<form>` element is theme-customizable via
// `theme.components.Form.styleOverrides.root`.
const FormRoot = styled('form', { name: 'Form', label: 'Form' })()

/**
 * Renders a `<form>` and provides form-wide defaults through `FormContext` - the lowest priority in
 * the override chain (FormControl and explicit control props win). `@submit` is the listener of the
 * element.
 */
export const Form = defineComponent<FormProps, Record<never, never>, string, SlotsType<FormSlots>>(
  (props, { attrs, slots }) => {
    provide(
      FormContext,
      computed(() => ({
        size: props.size,
        color: props.color,
        textColor: props.textColor,
        disabled: props.disabled,
        fullWidth: props.fullWidth,
      }))
    )
    return () =>
      h(
        FormRoot,
        {
          ...rootProps({ style: props.style }, attrs),
          novalidate: props.noValidate || attrs.novalidate,
        },
        slots
      )
  },
  {
    name: 'Form',
    inheritAttrs: false,
    props: {
      ...declare('size', 'color', 'textColor', 'style'),
      disabled: flag,
      fullWidth: flag,
      noValidate: flag,
    },
    slots: {},
  }
)
