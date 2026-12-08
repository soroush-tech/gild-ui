import { computed, defineComponent, h, provide, type SlotsType } from 'vue'
import { styled } from '../styled'
import { declare, flag, rootProps } from '../props'
import {
  buttonGroupShouldForwardProp,
  buttonGroupStyles,
  buttonGroupSystemProps,
} from '@gild-ui/shared/styles/ButtonGroup'
import { ButtonGroupContext } from './ButtonGroupContext'
import type { ButtonGroupProps, ButtonGroupSlots } from './ButtonGroup.types'

const GroupRoot = styled('div', {
  name: 'ButtonGroup',
  label: 'ButtonGroup',
  shouldForwardProp: buttonGroupShouldForwardProp,
  systemProps: buttonGroupSystemProps,
})(...buttonGroupStyles)

/**
 * Groups related `Button` immediate children into a visually joined cluster and gives
 * `variant` / `color` / `size` / `disabled` / `fullWidth` to them through `ButtonGroupContext`
 * (`provide`; explicit props on a child win).
 */
export const ButtonGroup = defineComponent<
  ButtonGroupProps,
  Record<never, never>,
  string,
  SlotsType<ButtonGroupSlots>
>(
  (props, { attrs, slots }) => {
    // color/size stay undefined here so children fall back to theme.defaults themselves.
    provide(
      ButtonGroupContext,
      computed(() => ({
        variant: props.variant ?? 'outlined',
        color: props.color,
        size: props.size,
        disabled: props.disabled ?? false,
        fullWidth: props.fullWidth ?? false,
      }))
    )
    return () =>
      h(
        GroupRoot,
        {
          as: props.as,
          role: 'group',
          orientation: props.orientation ?? 'horizontal',
          borderRadius: props.borderRadius,
          variant: props.variant ?? 'outlined',
          color: props.color,
          fullWidth: props.fullWidth ?? false,
          ...rootProps({ style: props.style }, attrs),
        },
        slots
      )
  },
  {
    name: 'ButtonGroup',
    inheritAttrs: false,
    props: {
      ...declare('variant', 'color', 'size', 'orientation', 'borderRadius', 'as', 'style'),
      disabled: flag,
      fullWidth: flag,
    },
    slots: {},
  }
)
