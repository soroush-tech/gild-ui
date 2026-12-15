import { computed, defineComponent, h, inject, onBeforeUnmount, type SlotsType } from 'vue'
import { formHelperTextStyles, resolveFormHelperText } from '@gild-ui/shared/styles/FormHelperText'
import { styled } from '../styled'
import { declare, flag } from '../props'
import { mergeOverrides } from '../overrides'
import { Typography } from '../Typography'
import { FormContext } from '../Form/FormContext'
import { FormControlContext } from '../FormControl/FormControlContext'
import type { FormHelperTextProps, FormHelperTextSlots } from './FormHelperText.types'

// Named styled root - theme-customizable via
// `theme.components.FormHelperText.styleOverrides.root`.
const FormHelperTextRoot = styled(Typography, {
  name: 'FormHelperText',
  label: 'FormHelperText',
})(formHelperTextStyles)

/**
 * Helper or error text for a field. Reads its id and error state from the FormControl around it and
 * says it is rendered, so the control points `aria-describedby` at it only while it is.
 */
export const FormHelperText = defineComponent<
  FormHelperTextProps,
  Record<never, never>,
  string,
  SlotsType<FormHelperTextSlots>
>(
  (props, { attrs, slots }) => {
    const control = inject(FormControlContext, undefined)
    const form = inject(FormContext, undefined)
    const attributes: Readonly<Record<string, unknown>> = attrs
    // Error color always wins; otherwise explicit color, then per-field/form `textColor`, then secondary.
    const text = computed(() =>
      resolveFormHelperText(
        {
          error: props.error,
          id: attributes.id as string | undefined,
          role: attributes.role as string | undefined,
          color: attributes.color as FormHelperTextProps['color'],
        },
        control?.value,
        form?.value
      )
    )
    control?.value.setHasHelperText(true)
    onBeforeUnmount(() => control?.value.setHasHelperText(false))

    return () => {
      const { id: _id, role: _role, color: _color, ...rest } = attributes
      return h(
        FormHelperTextRoot,
        {
          as: 'p',
          id: text.value.id,
          variant: 'caption',
          role: text.value.role,
          ...rest,
          ...mergeOverrides({ style: props.style, class: attributes.class }),
          color: text.value.color,
        },
        slots
      )
    }
  },
  {
    name: 'FormHelperText',
    inheritAttrs: false,
    props: { ...declare('style'), error: flag },
    slots: {},
  }
)
