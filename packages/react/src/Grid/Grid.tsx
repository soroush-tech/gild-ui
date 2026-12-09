import { styled } from '../style/styled'
import type { StrictStyled } from '#overrides'
import { gridShouldForwardProp, gridStyles, gridSystemProps } from '@gild-ui/shared/styles/Grid'
import { View } from '../View'
import type { GridProps } from './Grid.types'

const GridRoot = styled(View, {
  name: 'Grid',
  label: 'grid',
  shouldForwardProp: gridShouldForwardProp,
  systemProps: gridSystemProps,
})<GridProps>(gridStyles)

export const Grid = GridRoot as StrictStyled<typeof GridRoot>
