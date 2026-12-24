'use client'

import { flexShouldForwardProp, flexStyles, flexSystemProps } from '@gild-ui/shared/styles/Flex'
import { styled, type StyledRoot } from '../style/styled'
import { systemParsers } from '../style/systemProps'
import { View } from '../View'
import type { FlexProps } from '@gild-ui/react-core/Flex/Flex.types'

const FlexRoot = styled(View, {
  name: 'Flex',
  label: 'flex',
  shouldForwardProp: flexShouldForwardProp,
  systemProps: systemParsers(flexSystemProps),
})<Omit<FlexProps, 'style'>>(flexStyles)

/**
 * A flex container, a column unless `flexDirection` says otherwise: one element with View's style props
 * and the flexbox props. Its props are `@gild-ui/react`'s.
 */
export const Flex: StyledRoot<FlexProps> = FlexRoot
