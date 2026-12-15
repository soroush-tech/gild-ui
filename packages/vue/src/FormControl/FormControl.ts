import { computed, defineComponent, h, provide, ref, useId, type SlotsType } from 'vue'
import { formControlIds, formControlLayout } from '@gild-ui/shared/styles/FormControl'
import { styled } from '../styled'
import { declare, flag, rootProps } from '../props'
import { FlexRoot } from '../Flex/FlexRoot'
import { FormControlContext } from './FormControlContext'
import type { FormControlProps, FormControlSlots } from './FormControl.types'

// Named styled root - theme-customizable via
// `theme.components.FormControl.styleOverrides.root`.
const FormControlRoot = styled(FlexRoot, { name: 'FormControl', label: 'FormControl' })()

/**
 * Groups a label, control, and helper text and shares their state with `provide` - the fields read it
 * with `useFormControl`. Works standalone (no parent Form) and generates the id wiring, so `for` and
 * `aria-describedby` link without manual coordination.
 */
export const FormControl = defineComponent<
  FormControlProps,
  Record<never, never>,
  string,
  SlotsType<FormControlSlots>
>(
  (props, { attrs, slots }) => {
    const generatedId = useId()
    const hasHelperText = ref(false)
    const registeredLabelId = ref<string | null>(null)
    const setHasHelperText = (present: boolean) => {
      hasHelperText.value = present
    }
    const setLabelId = (id: string | null) => {
      registeredLabelId.value = id
    }

    provide(
      FormControlContext,
      computed(() => {
        const id = props.id ?? generatedId
        return {
          id,
          ...formControlIds(id),
          registeredLabelId: registeredLabelId.value,
          setLabelId,
          error: props.error,
          disabled: props.disabled,
          required: props.required,
          size: props.size,
          fullWidth: props.fullWidth,
          color: props.color,
          textColor: props.textColor,
          hasHelperText: hasHelperText.value,
          setHasHelperText,
        }
      })
    )

    // The field's state is the context's; the root takes the attributes and `style`, as on the web.
    return () =>
      h(
        FormControlRoot,
        // The label, the control and the helper text in a column (see `formControlLayout`).
        { ...formControlLayout(props.fullWidth), ...rootProps({ style: props.style }, attrs) },
        slots
      )
  },
  {
    name: 'FormControl',
    inheritAttrs: false,
    props: {
      ...declare('id', 'size', 'color', 'textColor', 'style'),
      error: flag,
      disabled: flag,
      required: flag,
      fullWidth: flag,
    },
    slots: {},
  }
)
