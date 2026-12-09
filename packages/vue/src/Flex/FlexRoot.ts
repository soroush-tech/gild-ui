import { styled } from '../styled'
import { flexShouldForwardProp, flexStyles, flexSystemProps } from '@gild-ui/shared/styles/Flex'
import { ViewRoot } from '../View/ViewRoot'

/** The styled element a `Flex` renders, which `Paper`, `AppBar` and `Avatar` style again. */
export const FlexRoot = styled(ViewRoot, {
  name: 'Flex',
  label: 'flex',
  shouldForwardProp: flexShouldForwardProp,
  systemProps: flexSystemProps,
})(flexStyles)
