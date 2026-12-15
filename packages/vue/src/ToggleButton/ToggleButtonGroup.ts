import { computed, defineComponent, h, provide, type SlotsType } from 'vue'
import { useTheme } from '@umber-style/vue'
import { themeDefault } from '@gild-ui/core/theme'
import { styled } from '../styled'
import { declare, flag, rootProps } from '../props'
import { ButtonGroup } from '../ButtonGroup'
import {
  nextToggleGroupValue,
  toggleButtonGroupStyles,
} from '@gild-ui/shared/styles/ToggleButtonGroup'
import { ToggleButtonGroupContext } from './ToggleButtonGroupContext'
import type {
  ToggleButtonGroupEmits,
  ToggleButtonGroupProps,
  ToggleButtonGroupSlots,
} from './ToggleButtonGroup.types'

const ToggleButtonGroupRoot = styled(ButtonGroup, {
  name: 'ToggleButtonGroup',
  label: 'ToggleButtonGroup',
})(toggleButtonGroupStyles)

/**
 * A `ButtonGroup` of `ToggleButton`s with single (exclusive) or multiple selection, given to its
 * buttons through `ToggleButtonGroupContext`. Controlled: the app owns the value, through `v-model`
 * or `value` and the `change` event. Its look (`color`, `size`, `disabled`, `fullWidth`) reaches the
 * buttons through `ButtonGroup` as usual.
 */
export const ToggleButtonGroup = defineComponent<
  ToggleButtonGroupProps,
  ToggleButtonGroupEmits,
  string,
  SlotsType<ToggleButtonGroupSlots>
>(
  (props, { attrs, emit, slots }) => {
    const theme = useTheme()
    const selection = () => props.modelValue ?? props.value ?? null
    provide(
      ToggleButtonGroupContext,
      computed(() => ({
        value: selection(),
        onToggle: (buttonValue) => {
          const next = nextToggleGroupValue(selection(), buttonValue, props.isExclusive ?? false)
          emit('update:modelValue', next)
          emit('change', next)
        },
      }))
    )
    return () =>
      h(
        ToggleButtonGroupRoot,
        {
          color: props.color ?? themeDefault(theme.value, 'neutralColor', 'default'),
          ...rootProps({ style: props.style }, attrs),
        },
        slots
      )
  },
  {
    name: 'ToggleButtonGroup',
    inheritAttrs: false,
    props: { ...declare('value', 'modelValue', 'color', 'style'), isExclusive: flag },
    emits: { change: () => true, 'update:modelValue': () => true },
    slots: {},
  }
)
