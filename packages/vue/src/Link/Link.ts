import { defineComponent, h, type SlotsType } from 'vue'
import { useTheme } from '@umber-style/vue'
import { styled } from '../styled'
import { declare } from '../props'
import { mergeOverrides } from '../overrides'
import { Typography } from '../Typography'
import { themeDefault } from '@gild-ui/core/theme'
import { getAnchorRel } from '@gild-ui/core/utils'
import { linkShouldForwardProp, linkStyles } from '@gild-ui/shared/styles/Link'
import type { LinkProps, LinkSlots } from './Link.types'

const LinkBase = styled(Typography, {
  name: 'Link',
  label: 'Link',
  shouldForwardProp: linkShouldForwardProp,
})(...linkStyles)

/**
 * @description A text link in the accent color of the theme, underlined always, on hover or never. It
 * renders an `<a>`, or a router's link component through `as`.
 */
export const Link = defineComponent<LinkProps, Record<never, never>, string, SlotsType<LinkSlots>>(
  (props, { attrs, slots }) => {
    const theme = useTheme()
    // The attributes of the anchor, read as values: the engine takes `style` as a sheet entry.
    const attributes: Readonly<Record<string, unknown>> = attrs
    return () => {
      const { underline, color, variant, target, rel, as, style } = props
      return h(
        LinkBase,
        {
          as: as ?? 'a',
          underline: underline ?? themeDefault(theme.value, 'linkUnderline', 'always'),
          color: color ?? themeDefault(theme.value, 'accentTextColor', 'primary'),
          variant: variant ?? 'inherit',
          target,
          rel: getAnchorRel(target, rel),
          ...attributes,
          ...mergeOverrides({ style, class: attributes.class }),
        },
        slots
      )
    }
  },
  {
    name: 'Link',
    inheritAttrs: false,
    props: declare('underline', 'color', 'variant', 'target', 'rel', 'as', 'style'),
    slots: {},
  }
)
