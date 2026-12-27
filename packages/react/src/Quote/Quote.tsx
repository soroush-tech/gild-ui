import { styled } from '@gild-ui/react-core/style/styled'
import type { StrictStyled } from '@gild-ui/react-core/style/overrides'
import { quoteStyles } from '@gild-ui/shared/styles/Quote'
import { View } from '@gild-ui/react-core/View'

/**
 * A View with a 2px primary border on the side its text starts - the left, the right in a
 * right-to-left page, with or without the plugin - used for terminal readouts and markdown
 * blockquotes.
 */
const QuoteRoot = styled(View, { name: 'Quote', label: 'Quote' })(quoteStyles)

export const Quote = QuoteRoot as StrictStyled<typeof QuoteRoot>
