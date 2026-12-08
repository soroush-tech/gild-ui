import type { CSSProperties, ElementType, HTMLAttributes } from 'react'
import type { StyleOverride } from '#overrides'
import type { TypographyOwnProps } from '@gild-ui/shared/props/Typography'

export type {
  TypographyVariant,
  TypographyAlign,
  TextColorToken,
  BackgroundToken,
  TypographyOwnerState,
  TypographySlot,
  TypographyThemeConfig,
} from '@gild-ui/shared/props/Typography'

export interface TypographyProps
  extends Omit<HTMLAttributes<HTMLElement>, 'color' | 'style'>, TypographyOwnProps {
  /** Overrides the CSS of the element: an entry of `StyleSheet.create`, or a list of them. */
  style?: StyleOverride
  textTransform?: CSSProperties['textTransform']
  as?: ElementType
}
