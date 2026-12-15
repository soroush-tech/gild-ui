import { defineComponent, h, type SlotsType } from 'vue'
import { alertTitleStyles } from '@gild-ui/shared/styles/AlertTitle'
import { styled } from '../../styled'
import { declare, rootProps } from '../../props'
import type { AlertTitleProps, AlertTitleSlots } from './AlertTitle.types'

const AlertTitleRoot = styled('div', {
  name: 'AlertTitle',
  label: 'AlertTitle',
})(alertTitleStyles)

/** @description The title of an `Alert`: its first line of the message, in a heavier weight. */
export const AlertTitle = defineComponent<
  AlertTitleProps,
  Record<never, never>,
  string,
  SlotsType<AlertTitleSlots>
>(
  (props, { attrs, slots }) =>
    () =>
      h(AlertTitleRoot, rootProps({ style: props.style }, attrs), slots),
  {
    name: 'AlertTitle',
    inheritAttrs: false,
    props: declare('style'),
    slots: {},
  }
)
