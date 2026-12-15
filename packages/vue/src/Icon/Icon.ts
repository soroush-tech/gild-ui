import { defineComponent, h, type SlotsType } from 'vue'
import { useTheme } from '@umber-style/vue'
import { styled } from '../styled'
import { declare, rootProps } from '../props'
import {
  iconColor,
  iconShouldForwardProp,
  iconSize,
  iconStyles,
  iconSystemProps,
} from '@gild-ui/shared/styles/Icon'
import { icons } from './icons'
import type { IconProps, IconSlots } from './Icon.types'

const IconRoot = styled('svg', {
  name: 'Icon',
  label: 'icon',
  shouldForwardProp: iconShouldForwardProp,
  systemProps: iconSystemProps,
})(iconStyles)

export const Icon = defineComponent<IconProps, Record<never, never>, string, SlotsType<IconSlots>>(
  (props, { attrs }) => {
    const theme = useTheme()
    return () => {
      const size = iconSize(theme.value, props.size)
      return h(IconRoot, {
        as: icons[props.name],
        color: iconColor(theme.value, props.color),
        width: size,
        height: size,
        'aria-hidden': 'true',
        ...rootProps({ style: props.style }, attrs),
      })
    }
  },
  {
    name: 'Icon',
    inheritAttrs: false,
    props: { name: null, ...declare('color', 'size', 'style') },
    slots: {},
  }
)
