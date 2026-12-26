import { styled } from '../style/styled'
import type { StrictStyled } from '#overrides'
import { flexShouldForwardProp, flexStyles, flexSystemProps } from '@gild-ui/shared/styles/Flex'
import { View } from '../View'
import type { FlexProps } from './Flex.types'

const FlexRoot = styled(View, {
  name: 'Flex',
  label: 'flex',
  shouldForwardProp: flexShouldForwardProp,
  systemProps: flexSystemProps,
})<FlexProps>(flexStyles)

export const Flex = FlexRoot as StrictStyled<typeof FlexRoot>
