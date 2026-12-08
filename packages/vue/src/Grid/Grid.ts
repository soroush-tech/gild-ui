import { defineComponent, h, type SlotsType } from 'vue'
import { styled } from '../styled'
import { declare, rootProps } from '../props'
import { gridShouldForwardProp, gridStyles, gridSystemProps } from '@gild-ui/shared/styles/Grid'
import { ViewRoot } from '../View/ViewRoot'
import type { GridProps, GridSlots } from './Grid.types'

const GridRoot = styled(ViewRoot, {
  name: 'Grid',
  label: 'grid',
  shouldForwardProp: gridShouldForwardProp,
  systemProps: gridSystemProps,
})(gridStyles)

export const Grid = defineComponent<GridProps, Record<never, never>, string, SlotsType<GridSlots>>(
  (props, { attrs, slots }) =>
    () =>
      h(GridRoot, rootProps(props, attrs), slots),
  {
    name: 'Grid',
    inheritAttrs: false,
    props: declare('style'),
    slots: {},
  }
)
