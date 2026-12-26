import type { CSSProperties, ElementType } from 'react'
import type { PaperOwnProps } from '@gild-ui/shared/props/Paper'
import type { FlexProps } from '../Flex/Flex.types'

export type {
  PaperElevation,
  PaperOwnerState,
  PaperSlot,
  PaperThemeConfig,
} from '@gild-ui/shared/props/Paper'

export interface PaperProps extends FlexProps, PaperOwnProps {
  /** CSS transition for surface animations (e.g. hover elevation change). */
  transition?: CSSProperties['transition']
  /** CSS border-style value (e.g. 'solid', 'dashed'). */
  borderStyle?: CSSProperties['borderStyle']
  /** Renders the surface as a different element (e.g. 'section'). */
  as?: ElementType
}
