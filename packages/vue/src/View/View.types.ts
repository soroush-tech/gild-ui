import type { CSSProperties, HTMLAttributes } from 'vue'
import type { ViewOwnProps } from '@gild-ui/shared/props/View'
import type { StyleOverride } from '../overrides'
import type { Slot } from '../props'

export type {
  ViewBackgroundToken,
  ViewBorderColorToken,
  ViewBorderRadiusToken,
  ViewBorderWidthToken,
  ViewColorToken,
  ViewOwnerState,
  ViewSlot,
  ViewThemeConfig,
} from '@gild-ui/shared/props/View'

/** The props of `View`: its own props, and the attributes and listeners of the element in Vue's form. */
export type ViewProps = ViewOwnProps &
  Omit<Omit<HTMLAttributes, 'style'>, keyof ViewOwnProps> & {
    /** Overrides the CSS of the element: an entry of `StyleSheet.create`, or a list of them. */
    style?: StyleOverride
    cursor?: CSSProperties['cursor']
  }

/** The slots of the `View` component: the content. */
export interface ViewSlots {
  default?: Slot
}
