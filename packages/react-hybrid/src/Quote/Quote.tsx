'use client'

import { styled, type StyledRoot } from '../style/styled'
import { View } from '../View'
import { quoteStyles } from './Quote.styles'
import type { QuoteProps } from '@gild-ui/react-core/Quote/Quote.types'

const QuoteRoot = styled(View, { name: 'Quote', label: 'Quote' })<Omit<QuoteProps, 'style'>>(
  quoteStyles
)

/**
 * A View with a 2px primary border on the side its text starts (the left, the right right to left),
 * for quotations, terminal readouts and the blockquotes of markdown. Its props are View's, as in
 * `@gild-ui/react`.
 */
export const Quote: StyledRoot<QuoteProps> = QuoteRoot
