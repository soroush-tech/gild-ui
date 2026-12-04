import { styled } from '../style/styled'
import { createShouldForwardProp, props } from '@soroush.tech/styled-system/should-forward-prop'
import { flexbox, space } from '@soroush.tech/styled-system'
import { withRootOverrides } from '../style/withRootOverrides'
import { View } from '../View'
import type { FlexProps } from './Flex.types'

const shouldForwardProp = createShouldForwardProp([...props, 'layout'])

const FlexRoot = styled(View, {
  name: 'Flex',
  label: 'flex',
  shouldForwardProp,
  systemProps: [flexbox, space],
})<FlexProps>({ display: 'flex', flexDirection: 'column' })

export const Flex = withRootOverrides(FlexRoot)
