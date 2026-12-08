import { defineComponent, h, type SlotsType } from 'vue'
import { useTheme } from '@umber-style/vue'
import { styled } from '../styled'
import { declare, rootProps } from '../props'
import {
  typographyShouldForwardProp,
  typographyStyles,
  typographySystemProps,
} from '@gild-ui/shared/styles/Typography'
import type { TypographyProps, TypographySlots } from './Typography.types'

const TypographyBase = styled('p', {
  name: 'Typography',
  label: 'Typography',
  shouldForwardProp: typographyShouldForwardProp,
  systemProps: typographySystemProps,
})(...typographyStyles)

export const Typography = defineComponent<
  TypographyProps,
  Record<never, never>,
  string,
  SlotsType<TypographySlots>
>(
  (props, { attrs, slots }) => {
    const theme = useTheme()
    return () => {
      const variant = props.variant ?? 'body1'
      // The theme holds a tag name; `as` takes any tag or component.
      const element = props.as ?? theme.value.typography[variant].element
      return h(TypographyBase, { as: element, variant, ...rootProps(props, attrs) }, slots)
    }
  },
  {
    name: 'Typography',
    inheritAttrs: false,
    props: declare('variant', 'align', 'gutterBottom', 'noWrap', 'as', 'style'),
    slots: {},
  }
)
