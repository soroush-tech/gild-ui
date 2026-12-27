import { defineComponent, h, type SlotsType } from 'vue'
import { useTheme } from '@umber-style/vue'
import { themeDefault } from '@gild-ui/core/theme'
import { paperShouldForwardProp, paperStyles, paperTextStyles } from '@gild-ui/shared/styles/Paper'
import { styled } from '../styled'
import { declare, rootProps } from '../props'
import { FlexRoot } from '../Flex/FlexRoot'
import type { PaperProps, PaperSlots } from './Paper.types'

const PaperRoot = styled(FlexRoot, {
  name: 'Paper',
  label: 'paper',
  shouldForwardProp: paperShouldForwardProp,
})(paperTextStyles, paperStyles)

/** @description A surface of the theme: its background, its corners, its padding and its shadow. */
export const Paper = defineComponent<
  PaperProps,
  Record<never, never>,
  string,
  SlotsType<PaperSlots>
>(
  (props, { attrs, slots }) => {
    const theme = useTheme()
    return () =>
      h(
        PaperRoot,
        {
          elevation: props.elevation ?? 1,
          // The style props stay attributes; Paper gives three of them a default.
          p: attrs.p ?? 2,
          bg: attrs.bg ?? themeDefault(theme.value, 'surfaceBg', 'paper'),
          borderRadius: attrs.borderRadius ?? themeDefault(theme.value, 'surfaceRadius', 'sq'),
          ...rootProps(props, attrs),
        },
        slots
      )
  },
  {
    name: 'Paper',
    inheritAttrs: false,
    props: declare('elevation', 'as', 'style'),
    slots: {},
  }
)
