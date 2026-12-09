import type { ViewProps, ViewSlots } from '../View/View.types'

export type {
  BackdropOwnerState,
  BackdropSlot,
  BackdropThemeConfig,
} from '@gild-ui/shared/props/Backdrop'

/** The props of `Backdrop`: those of a `View`. */
export type BackdropProps = ViewProps

/** The slots of the `Backdrop` component: the content. */
export type BackdropSlots = ViewSlots
