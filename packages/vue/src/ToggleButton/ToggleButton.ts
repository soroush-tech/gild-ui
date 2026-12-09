import { defineComponent, h, inject, mergeProps, type SlotsType } from 'vue'
import { useTheme } from '@umber-style/vue'
import { themeDefault } from '@gild-ui/core/theme'
import { styled } from '../styled'
import { declare, flag } from '../props'
import { Button } from '../Button'
import { ButtonGroupContext } from '../ButtonGroup/ButtonGroupContext'
import {
  toggleButtonShouldForwardProp,
  toggleButtonStyles,
} from '@gild-ui/shared/styles/ToggleButton'
import { isToggleValueSelected } from '@gild-ui/shared/styles/ToggleButtonGroup'
import { ToggleButtonGroupContext } from './ToggleButtonGroupContext'
import type { ToggleButtonEmits, ToggleButtonProps, ToggleButtonSlots } from './ToggleButton.types'

const ToggleButtonRoot = styled(Button, {
  name: 'ToggleButton',
  label: 'ToggleButton',
  shouldForwardProp: toggleButtonShouldForwardProp,
})(toggleButtonStyles)

/**
 * A toggle button (text or icon), alone or in a `ToggleButtonGroup`: an outlined `Button` with the
 * colors of its state, which `aria-pressed` reports. In a group, its selection comes from the group's
 * value, and its color, size, disabled and fullWidth from the group (its own props win).
 */
export const ToggleButton = defineComponent<
  ToggleButtonProps,
  ToggleButtonEmits,
  string,
  SlotsType<ToggleButtonSlots>
>(
  (props, { attrs, emit, slots }) => {
    const group = inject(ToggleButtonGroupContext, undefined)
    // Size / disabled / fullWidth are resolved by Button itself; color is resolved here too because
    // the selected-state styles need it. Explicit props win.
    const buttonGroup = inject(ButtonGroupContext, undefined)
    const theme = useTheme()
    return () => {
      const { value, isSelected, color, style } = props
      const selected = isSelected ?? isToggleValueSelected(value, group?.value.value)
      const resolvedColor =
        color ?? buttonGroup?.value.color ?? themeDefault(theme.value, 'neutralColor', 'default')
      return h(
        ToggleButtonRoot,
        mergeProps(
          {
            type: 'button',
            variant: 'outlined',
            isSelected: selected,
            color: resolvedColor,
            'aria-pressed': String(selected),
            value,
            ...attrs,
            style,
          },
          {
            // After the app's own listener, as on the web.
            onClick: () => {
              group?.value.onToggle?.(value)
              emit('change', value)
            },
          }
        ),
        slots
      )
    }
  },
  {
    name: 'ToggleButton',
    inheritAttrs: false,
    props: { value: null, ...declare('color', 'style'), isSelected: flag },
    emits: { change: () => true },
    slots: {},
  }
)
