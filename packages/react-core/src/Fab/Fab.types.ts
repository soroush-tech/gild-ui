import type { ReactNode, Ref } from 'react'
import type { SlotProps } from '#overrides'
import type { FabOwnProps, FabSlot } from '@gild-ui/shared/props/Fab'
import type { ButtonProps } from '../Button/Button.types'

export type { FabOwnerState, FabSlot, FabThemeConfig, FabVariant } from '@gild-ui/shared/props/Fab'

type FabButtonProps = Omit<
  ButtonProps,
  | 'variant'
  | 'shape'
  | 'endIcon'
  | 'loading'
  | 'loadingIndicator'
  | 'loadingPosition'
  | 'fullWidth'
  | 'href'
  | 'target'
  | 'rel'
  | 'gap'
  | 'slotProps'
>

export type FabProps = FabButtonProps &
  FabOwnProps & {
    /** An extended fab's icon, before the label. A circular one is its content. */
    startIcon?: ReactNode
    /** The button element, for a trigger that places something against it or moves its focus. */
    ref?: Ref<HTMLButtonElement>
    /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. `root` is merged before `style` and `className`. */
    slotProps?: SlotProps<FabSlot>
  }
