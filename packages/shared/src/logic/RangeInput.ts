import type { RangeInputMark, RangeInputOwnerState, RangeInputOwnProps } from '../props/RangeInput'
import { getMarks } from '../styles/RangeInput'
import type { Theme } from '../theme/themes'

type Defaulted = 'step' | 'shiftStep' | 'orientation' | 'track' | 'valueLabel' | 'shouldSwapThumbs'

/** The `aria-*` attributes among `attributes`: every thumb takes them. */
export const ariaAttributesOf = (attributes: Record<string, unknown>) =>
  Object.fromEntries(Object.entries(attributes).filter(([key]) => key.startsWith('aria-')))

/**
 * What a slider reads: each prop its own, else the theme's default prop, else the default (a range
 * of 0 to 100); its color the field's (`error` when the field is in error), and its marks for its range.
 */
export function resolveRangeInput<Label>(
  own: Pick<RangeInputOwnProps, Defaulted> & {
    marks?: boolean | readonly RangeInputMark<Label>[]
    min?: number
    max?: number
  },
  dp: Pick<RangeInputOwnerState, Defaulted>,
  field: { error?: boolean; color?: keyof Theme['palette'] }
) {
  // `null` is a step of its own: the value moves between the marks.
  const step = own.step === undefined ? (dp.step ?? 1) : own.step
  const { min = 0, max = 100 } = own
  return {
    min,
    max,
    color: (field.error ? 'error' : (field.color ?? 'primary')) as keyof Theme['palette'],
    step,
    shiftStep: own.shiftStep ?? dp.shiftStep ?? 10,
    orientation: own.orientation ?? dp.orientation ?? 'horizontal',
    track: own.track ?? dp.track ?? 'normal',
    valueLabel: own.valueLabel ?? dp.valueLabel ?? 'off',
    shouldSwapThumbs: own.shouldSwapThumbs ?? dp.shouldSwapThumbs ?? true,
    marks: getMarks(own.marks ?? false, step, min, max),
  }
}
