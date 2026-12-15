import { defineComponent, h, type SlotsType } from 'vue'
import {
  appBarShouldForwardProp,
  appBarStyles,
  appBarSystemProps,
} from '@gild-ui/shared/styles/AppBar'
import { styled } from '../styled'
import { declare, flag, rootProps } from '../props'
import { FlexRoot } from '../Flex/FlexRoot'
import type { AppBarProps, AppBarSlots } from './AppBar.types'

const AppBarBase = styled(FlexRoot, {
  name: 'AppBar',
  label: 'AppBar',
  shouldForwardProp: appBarShouldForwardProp,
  systemProps: appBarSystemProps,
})(...appBarStyles)

/** @description The bar at the top of a page: a `header` with the color, padding and shadow of the theme. */
export const AppBar = defineComponent<
  AppBarProps,
  Record<never, never>,
  string,
  SlotsType<AppBarSlots>
>(
  (props, { attrs, slots }) =>
    () =>
      h(
        AppBarBase,
        { as: 'header', ...rootProps(props, attrs), elevation: props.elevation ?? 4 },
        slots
      ),
  {
    name: 'AppBar',
    inheritAttrs: false,
    props: { ...declare('elevation', 'size', 'style'), blur: flag },
    slots: {},
  }
)
