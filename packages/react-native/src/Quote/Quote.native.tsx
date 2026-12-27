import { viewShouldForwardProp, viewSystemProps } from '@gild-ui/shared/styles/View'
import type { StyleTheme } from '@gild-ui/shared/theme/themes'
import type { StrictStyled } from '../platform/overrides'
import { styled } from '@gild-ui/react-core/style/styled'
import type { QuoteProps } from '@gild-ui/react-core/Quote/Quote.types'

// The phone's Quote, over the same props as the web's: a platform `View` with the style props of View
// and a 2px primary border on the side its text starts. The web's logical `border-inline-start` is the
// platform's `borderStart*`, which `Direction` mirrors right to left as the web's does. The root is a
// `div` with View's style props, not a style of `View`: the platform's `styled` hands a component only
// the props a native view knows.

const QuoteRoot = styled('div', {
  name: 'Quote',
  label: 'Quote',
  shouldForwardProp: viewShouldForwardProp,
  systemProps: viewSystemProps,
})<QuoteProps>(({ theme }: { theme: StyleTheme }) => ({
  borderStartWidth: 2,
  borderStartColor: theme.border.primary,
  borderStyle: 'solid',
}))

export const Quote = QuoteRoot as StrictStyled<typeof QuoteRoot>
