import { styled } from '../style/styled'
import type { StrictStyled } from '#overrides'
import { viewShouldForwardProp, viewSystemProps } from '@gild-ui/shared/styles/View'
import type { ViewProps } from './View.types'

const ViewRoot = styled('div', {
  name: 'View',
  label: 'View',
  shouldForwardProp: viewShouldForwardProp,
  systemProps: viewSystemProps,
})<ViewProps>()

export const View = ViewRoot as StrictStyled<typeof ViewRoot>
