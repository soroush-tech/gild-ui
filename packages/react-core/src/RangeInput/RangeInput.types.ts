import type { ReactNode, SyntheticEvent } from 'react'
import type { SlotProps, StyleOverride } from '#overrides'
import type {
  RangeInputMark as Mark,
  RangeInputOwnProps,
  RangeInputSlot,
} from '@gild-ui/shared/props/RangeInput'

export type {
  RangeInputOwnerState,
  RangeInputSlot,
  RangeInputThemeConfig,
  RangeInputTrack,
  RangeInputValueLabel,
} from '@gild-ui/shared/props/RangeInput'

/** A tick on the rail, with a label under it when it has one. */
export type RangeInputMark = Mark<ReactNode>

export interface RangeInputProps extends RangeInputOwnProps {
  /** Fired as the value changes. `event.target` is `{ value, name }`, as a form library reads it. */
  onChange?: (event: Event, value: number | number[], activeThumb: number) => void
  /** Fired when a change is done: on release, and after every key. */
  onChangeCommitted?: (event: Event | SyntheticEvent, value: number | number[]) => void
  /** `true` marks every step; or the marks, each with the label it shows under it. Default: `false`. */
  marks?: boolean | readonly RangeInputMark[]
  /** What the label says. Default: the scaled value. */
  formatValueLabel?: (value: number, index: number) => ReactNode
  className?: string
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<RangeInputSlot>
}
