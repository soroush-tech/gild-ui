import type { CSSProperties, HTMLAttributes } from 'react'
import type { StyleOverride } from '#overrides'
import type { ViewOwnProps } from '@gild-ui/shared/props/View'

export type {
  ViewColorToken,
  ViewBackgroundToken,
  ViewBorderColorToken,
  ViewBorderWidthToken,
  ViewBorderRadiusToken,
  ViewOwnerState,
  ViewSlot,
  ViewThemeConfig,
} from '@gild-ui/shared/props/View'

export interface ViewProps
  extends Omit<HTMLAttributes<HTMLElement>, 'color' | 'style'>, ViewOwnProps {
  /** Overrides the CSS of the element: an entry of `StyleSheet.create`, or a list of them. */
  style?: StyleOverride
  cursor?: CSSProperties['cursor']
}
