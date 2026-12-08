import { defineComponent, h, type FunctionalComponent, type SlotsType } from 'vue'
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
import type { IconName } from '@gild-ui/shared/props/Icon'
import { icons } from './icons'
import type { IconProps, IconSlots } from './Icon.types'

/**
 * The glyph of `icon`, drawn as the root's element. The root forwards every attribute to a component,
 * so the style props (`color`, `width`, `m`, ...), which are its classes, are kept off the svg here.
 */
const Glyph: FunctionalComponent<{ icon: IconName }> = (props, { attrs }) =>
  h(
    icons[props.icon],
    Object.fromEntries(
      Object.entries(attrs).filter(([name]) => name === 'class' || iconShouldForwardProp(name))
    )
  )
Glyph.props = ['icon']
Glyph.inheritAttrs = false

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
        as: Glyph,
        icon: props.name,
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
