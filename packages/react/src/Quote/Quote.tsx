import { styled } from '../style/styled'
import { withRootOverrides } from '../style/withRootOverrides'
import { View, type ViewProps } from '../View'

export type QuoteProps = ViewProps

/**
 * A View with a 2px primary border on the side its text starts - the left, the right in a
 * right-to-left page, with or without the plugin - used for terminal readouts and markdown
 * blockquotes.
 */
const QuoteRoot = styled(View, { name: 'Quote', label: 'Quote' })(({ theme }) => ({
  borderInlineStart: `2px solid ${theme.border.primary}`,
}))

export const Quote = withRootOverrides(QuoteRoot)
