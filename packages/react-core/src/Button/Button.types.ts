import type { ButtonHTMLAttributes, ReactNode } from 'react'
import type { SlotProps, StyleOverride } from '#overrides'
import type { ButtonOwnProps, ButtonSlot } from '@gild-ui/shared/props/Button'

export type {
  ButtonOwnerState,
  ButtonVariant,
  ButtonSlot,
  ButtonThemeConfig,
  ButtonColor,
  ButtonSize,
  ButtonShape,
  ButtonLoadingPosition,
  GapToken,
} from '@gild-ui/shared/props/Button'

export interface ButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'color' | 'style'>, ButtonOwnProps {
  /** Icon rendered before the label. */
  startIcon?: ReactNode
  /** Icon rendered after the label. */
  endIcon?: ReactNode
  /** Custom loading element. Default: animated spinner. */
  loadingIndicator?: ReactNode
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<ButtonSlot>
}
