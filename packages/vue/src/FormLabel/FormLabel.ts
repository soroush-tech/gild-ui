import { computed, defineComponent, h, inject, onBeforeUnmount, watch, type SlotsType } from 'vue'
import { formLabelStyles, resolveFormLabel } from '@gild-ui/shared/styles/FormLabel'
import { styled } from '../styled'
import { declare, flag } from '../props'
import { mergeOverrides } from '../overrides'
import { Typography } from '../Typography'
import { FormContext } from '../Form/FormContext'
import { FormControlContext } from '../FormControl/FormControlContext'
import type { FormLabelProps, FormLabelSlots } from './FormLabel.types'

// Named styled root - theme-customizable via
// `theme.components.FormLabel.styleOverrides.root`.
const FormLabelRoot = styled(Typography, { name: 'FormLabel', label: 'FormLabel' })(formLabelStyles)

/**
 * Renders a `<label>` linked to the control by `for`, reading the id and the `required` flag from the
 * FormControl around it. All Typography props pass through, so it restyles freely while the wiring
 * stays automatic.
 */
export const FormLabel = defineComponent<
  FormLabelProps,
  Record<never, never>,
  string,
  SlotsType<FormLabelSlots>
>(
  (props, { attrs, slots }) => {
    const control = inject(FormControlContext, undefined)
    const form = inject(FormContext, undefined)
    // The attributes of the label, read as values: the engine takes `style` as a sheet entry.
    const attributes: Readonly<Record<string, unknown>> = attrs
    // Explicit props win, then the field, then the form.
    const label = computed(() =>
      resolveFormLabel(
        {
          required: props.required,
          htmlFor: props.htmlFor ?? (attributes.for as string | undefined),
          id: attributes.id as string | undefined,
          color: attributes.color as FormLabelProps['color'],
        },
        control?.value,
        form?.value
      )
    )

    // Registers the id it renders, so a group control names itself by it only while it is rendered.
    // Inside a FormControl it always has an id (the field's `labelId`, or its own).
    watch(
      () => label.value.id,
      (id) => {
        if (id) control?.value.setLabelId(id)
      },
      { immediate: true }
    )
    onBeforeUnmount(() => control?.value.setLabelId(null))

    return () => {
      const { id: _id, for: _for, color: _color, ...rest } = attributes
      return h(
        FormLabelRoot,
        {
          as: 'label',
          id: label.value.id,
          // The DOM property, which Vue writes as the `for` attribute (on a server too): Typography's
          // element forwards the web's attribute names. Left out with no control to name.
          ...(label.value.htmlFor === undefined ? {} : { htmlFor: label.value.htmlFor }),
          variant: 'body2',
          ...rest,
          ...mergeOverrides({ style: props.style, class: attributes.class }),
          color: label.value.color,
        },
        () => [slots.default?.(), label.value.isRequired ? ' *' : '']
      )
    }
  },
  {
    name: 'FormLabel',
    inheritAttrs: false,
    props: { ...declare('htmlFor', 'style'), required: flag },
    slots: {},
  }
)
