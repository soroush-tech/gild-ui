import type { ReactNode } from 'react'
import type { SlotProps, StyleOverride } from '#overrides'
import type { NumberInputOwnProps, NumberInputSlot } from '@gild-ui/shared/props/NumberInput'

export type {
  NumberInputOwnerState,
  NumberInputSlot,
  NumberInputSpinButtons,
  NumberInputThemeConfig,
  NumberInputVariant,
} from '@gild-ui/shared/props/NumberInput'

export interface NumberInputProps extends NumberInputOwnProps {
  /** Fired as the number changes - as it is typed, stepped or cleared. */
  onChange?: (value: number | null) => void
  /** Fired when the number is settled: on blur, Enter, a step or Home/End. */
  onChangeCommitted?: (value: number | null) => void
  /** Content inside the frame before the number - an icon, a label. */
  startContent?: ReactNode
  /** Content inside the frame after the number, before the step buttons - a unit such as `px` or `%`, a button. */
  endContent?: ReactNode
  className?: string
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<NumberInputSlot>
}
