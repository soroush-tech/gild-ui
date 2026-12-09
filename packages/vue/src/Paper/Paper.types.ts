import type { CSSProperties } from 'vue'
import type { PaperOwnProps } from '@gild-ui/shared/props/Paper'
import type { FlexProps } from '../Flex/Flex.types'
import type { Slot, Tag } from '../props'

export type {
  PaperElevation,
  PaperOwnerState,
  PaperSlot,
  PaperThemeConfig,
} from '@gild-ui/shared/props/Paper'

/**
 * The props of `Paper`: Flex's, its surface, and `as`, a tag or a component. `transition` and
 * `borderStyle` are typed by Vue's CSS properties.
 */
export type PaperProps = Omit<FlexProps & PaperOwnProps, 'borderStyle'> & {
  /** CSS transition for surface animations (e.g. hover elevation change). */
  transition?: CSSProperties['transition']
  /** CSS border-style value (e.g. 'solid', 'dashed'). */
  borderStyle?: CSSProperties['borderStyle']
  /** Renders the surface as a different element (e.g. 'section'). */
  as?: Tag
}

/** The slots of the `Paper` component: the content. */
export interface PaperSlots {
  default?: Slot
}
