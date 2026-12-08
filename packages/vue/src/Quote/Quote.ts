import { defineComponent, h, type SlotsType } from 'vue'
import { quoteStyles } from '@gild-ui/shared/styles/Quote'
import { styled } from '../styled'
import { declare, rootProps } from '../props'
import { ViewRoot } from '../View/ViewRoot'
import type { QuoteProps, QuoteSlots } from './Quote.types'

const QuoteRoot = styled(ViewRoot, { name: 'Quote', label: 'Quote' })(quoteStyles)

/**
 * @description A View with a 2px primary border on the side its text starts - the left, the right in
 * a right-to-left page, with or without the plugin - used for terminal readouts and markdown
 * blockquotes.
 */
export const Quote = defineComponent<
  QuoteProps,
  Record<never, never>,
  string,
  SlotsType<QuoteSlots>
>(
  (props, { attrs, slots }) =>
    () =>
      h(QuoteRoot, rootProps(props, attrs), slots),
  {
    name: 'Quote',
    inheritAttrs: false,
    props: declare('style'),
    slots: {},
  }
)
