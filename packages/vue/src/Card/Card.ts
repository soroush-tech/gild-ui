import { defineComponent, h, type SlotsType } from 'vue'
import { useTheme } from '@umber-style/vue'
import {
  CARD_CAPTION_PROPS,
  CARD_TITLE_PROPS,
  cardVariantStyles,
  resolveCardVariant,
} from '@gild-ui/shared/styles/Card'
import { styled } from '../styled'
import { declare } from '../props'
import { mergeOverrides, type StyleOverride } from '../overrides'
import { useDefaultProps } from '../useDefaultProps'
import { Paper } from '../Paper'
import { Typography } from '../Typography'
import { Icon } from '../Icon'
import type { CardProps, CardSlots } from './Card.types'

const CardSurface = styled(Paper, { name: 'Card', label: 'CardSurface' })(cardVariantStyles)

// Named slots so `theme.components.Card.styleOverrides.title/caption/icon` can
// restyle them; prop-level customization flows through `defaultProps.*Props`.
const CardTitle = styled(Typography, { name: 'Card', slot: 'title', label: 'CardTitle' })()
const CardCaption = styled(Typography, { name: 'Card', slot: 'caption', label: 'CardCaption' })()
const CardIcon = styled(Icon, { name: 'Card', slot: 'icon', label: 'CardIcon' })()

/** The class and style of the props of a part, merged with its slot's: the slot's come after. */
const own = (props: { class?: unknown; style?: StyleOverride } | undefined) => ({
  class: props?.class,
  style: props?.style,
})

/**
 * @description A Paper surface with an optional icon, an overline title and a caption above its
 * content, in one of three variants: `paper`, `bracketBox` (two corner brackets) and `interactive`
 * (a hover fill).
 */
export const Card = defineComponent<CardProps, Record<never, never>, string, SlotsType<CardSlots>>(
  (props, { attrs, slots }) => {
    const theme = useTheme()
    const defaults = useDefaultProps('Card')
    // The attributes of the surface, read as values: the engine takes `style` as a sheet entry.
    const attributes: Readonly<Record<string, unknown>> = attrs
    return () => {
      const { icon, title, caption, iconProps, titleProps, captionProps, slotProps, style } = props
      const dp = defaults.value
      return h(
        CardSurface,
        {
          variant: resolveCardVariant(theme.value, props.variant, dp),
          flexDirection: 'column',
          ...attributes,
          ...mergeOverrides(slotProps?.root, { style, class: attributes.class }),
        },
        () => [
          icon !== undefined &&
            h(CardIcon, {
              name: icon,
              ...dp.iconProps,
              ...iconProps,
              ...mergeOverrides(own(iconProps), slotProps?.icon),
            }),
          slots.title
            ? slots.title()
            : title !== undefined &&
              h(
                CardTitle,
                {
                  ...CARD_TITLE_PROPS,
                  ...dp.titleProps,
                  ...titleProps,
                  ...mergeOverrides(own(titleProps), slotProps?.title),
                },
                () => title
              ),
          caption !== undefined &&
            h(
              CardCaption,
              {
                ...CARD_CAPTION_PROPS,
                ...dp.captionProps,
                ...captionProps,
                ...mergeOverrides(own(captionProps), slotProps?.caption),
              },
              () => caption
            ),
          slots.default?.(),
        ]
      )
    }
  },
  {
    name: 'Card',
    inheritAttrs: false,
    props: declare(
      'variant',
      'icon',
      'title',
      'caption',
      'iconProps',
      'titleProps',
      'captionProps',
      'slotProps',
      'style'
    ),
    slots: {},
  }
)
