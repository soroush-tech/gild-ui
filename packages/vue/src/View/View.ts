import { defineComponent, h, type HTMLAttributes, type SlotsType } from 'vue'
import { ViewRoot } from './ViewRoot'
import { declare, rootProps, type Listeners, type SharedProps, type Slot } from '../props'
import type { ViewProps as SharedViewProps } from '../../../react/src/View/View.types'

export type {
  ViewBackgroundToken,
  ViewBorderColorToken,
  ViewBorderRadiusToken,
  ViewBorderWidthToken,
  ViewColorToken,
  ViewOwnerState,
  ViewSlot,
  ViewThemeConfig,
} from '../../../react/src/View/View.types'

/** The props of `View`: the shared props of `@gild-ui/react`, and a listener for each DOM event of the element. */
export type ViewProps = SharedProps<SharedViewProps> & Listeners<HTMLAttributes>

/** The slots of the `View` component: the content. */
export interface ViewSlots {
  default?: Slot
}

export const View = defineComponent<ViewProps, Record<never, never>, string, SlotsType<ViewSlots>>(
  (props, { attrs, slots }) =>
    () =>
      h(ViewRoot, rootProps(props, attrs), slots),
  {
    name: 'View',
    inheritAttrs: false,
    props: declare('slotProps', 'style'),
    slots: {},
  }
)
