import { styled } from '@gild-ui/react-core/style/styled'
import type { StrictStyled } from '@gild-ui/react-core/style/overrides'
import { gridShouldForwardProp, gridStyles, gridSystemProps } from '@gild-ui/shared/styles/Grid'
import { View } from '@gild-ui/react-core/View'
import type { GridProps } from '@gild-ui/react-core/Grid/Grid.types'

const GridRoot = styled(View, {
  name: 'Grid',
  label: 'grid',
  shouldForwardProp: gridShouldForwardProp,
  systemProps: gridSystemProps,
})<GridProps>(gridStyles)

export const Grid = GridRoot as StrictStyled<typeof GridRoot>
