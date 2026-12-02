import { defineComponent, h, type HTMLAttributes, type SlotsType } from 'vue'
import { useTheme } from '@umber-style/vue'
import { styled } from '../styled'
import { declare, rootProps, type Listeners, type SharedProps, type Slot, type Tag } from '../props'
import { createShouldForwardProp, props } from '@soroush.tech/styled-system/should-forward-prop'
import {
  flexbox,
  border,
  position,
  system,
  space,
  layout,
  typography,
} from '@soroush.tech/styled-system'
import type { StyleTheme, Theme } from '../../../react/src/theme/themes'
import type { TypographyProps as SharedTypographyProps } from '../../../react/src/Typography/Typography.types'

export type {
  BackgroundToken,
  TextColorToken,
  TypographyAlign,
  TypographyOwnerState,
  TypographySlot,
  TypographyThemeConfig,
  TypographyVariant,
} from '../../../react/src/Typography/Typography.types'

/** The props of `Typography`: the shared props of `@gild-ui/react`, with `as` a tag or a component, and a listener for each DOM event of the element. */
export type TypographyProps = SharedProps<SharedTypographyProps, 'as'> &
  Listeners<HTMLAttributes> & { as?: Tag }

/** The slots of the `Typography` component: the content. */
export interface TypographySlots {
  default?: Slot
}

const shouldForwardProp = createShouldForwardProp([
  ...props,
  'noWrap',
  'gutterBottom',
  'align',
  'textTransform',
])

// color -> theme.text  /  bg -> theme.background  /  opacity -> raw  /  textTransform -> raw
const colorSystem = system({
  color: { property: 'color', scale: 'text' },
  bg: { property: 'backgroundColor', scale: 'background' },
  opacity: { property: 'opacity' },
  textTransform: { property: 'textTransform' },
})

const typographyVariants = ({
  variant = 'body1',
  theme,
}: Pick<TypographyProps, 'variant'> & { theme: StyleTheme }) => {
  const { fontSize, fontWeight, letterSpacing, textTransform } = theme.typography[variant]
  return {
    ...(fontSize !== undefined && { fontSize: theme.fontSizes[fontSize] }),
    ...(fontWeight && { fontWeight: theme.fontWeights[fontWeight as keyof Theme['fontWeights']] }),
    ...(letterSpacing && {
      letterSpacing: theme.letterSpacings[letterSpacing as keyof Theme['letterSpacings']],
    }),
    ...(textTransform && { textTransform }),
  }
}

const TypographyBase = styled('p', {
  name: 'Typography',
  label: 'Typography',
  shouldForwardProp,
  systemProps: [space, layout, colorSystem, typography, flexbox, border, position],
})(
  typographyVariants,
  ({ align }: TypographyProps) => (align ? { textAlign: align } : {}),
  ({ gutterBottom }: TypographyProps) => (gutterBottom ? { marginBottom: '0.5em' } : {}),
  ({ noWrap }: TypographyProps) =>
    noWrap ? { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } : {}
)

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
    props: declare('variant', 'align', 'gutterBottom', 'noWrap', 'as', 'slotProps', 'style'),
    slots: {},
  }
)
