import { defineComponent, h, type HTMLAttributes, type SlotsType } from 'vue'
import { styled } from '../styled'
import { declare, rootProps, type Listeners, type SharedProps, type Slot } from '../props'
import { createShouldForwardProp, props } from '@soroush.tech/styled-system/should-forward-prop'
import { flexbox, space } from '@soroush.tech/styled-system'
import { ViewRoot } from '../View/ViewRoot'
import type { FlexProps as SharedFlexProps } from '../../../react/src/Flex/Flex.types'

export type {
  FlexOwnerState,
  FlexSlot,
  FlexThemeConfig,
  GapToken,
} from '../../../react/src/Flex/Flex.types'

/** The props of `Flex`: the shared props of `@gild-ui/react`, and a listener for each DOM event of the element. */
export type FlexProps = SharedProps<SharedFlexProps> & Listeners<HTMLAttributes>

/** The slots of the `Flex` component: the content. */
export interface FlexSlots {
  default?: Slot
}

const shouldForwardProp = createShouldForwardProp([...props, 'layout'])

const FlexRoot = styled(ViewRoot, {
  name: 'Flex',
  label: 'flex',
  shouldForwardProp,
  systemProps: [flexbox, space],
})({ display: 'flex', flexDirection: 'column' })

export const Flex = defineComponent<FlexProps, Record<never, never>, string, SlotsType<FlexSlots>>(
  (props, { attrs, slots }) =>
    () =>
      h(FlexRoot, rootProps(props, attrs), slots),
  {
    name: 'Flex',
    inheritAttrs: false,
    props: declare('slotProps', 'style'),
    slots: {},
  }
)
