import { styled } from '../styled'
import { viewShouldForwardProp, viewSystemProps } from '@gild-ui/shared/styles/View'

/** The styled element a `View` renders, which `Flex` and `Modal` style again. */
export const ViewRoot = styled('div', {
  name: 'View',
  label: 'View',
  shouldForwardProp: viewShouldForwardProp,
  systemProps: viewSystemProps,
})()
