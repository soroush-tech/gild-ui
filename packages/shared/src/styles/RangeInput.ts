import { transition, transitions } from '@umber-style/motion'
import { alpha, type LiveValue } from '@umber-style/core'
import type { LayoutProps, SpaceProps } from '@soroush.tech/styled-system'
import { controlThumbShadow } from './controlThumb'
import { createShouldForwardProp, props } from './shouldForwardProp'
import { get, system, space } from '@soroush.tech/styled-system'
import { addExact, clamp, snapToStep } from '@gild-ui/core/utils'
import type { RangeInputMark, RangeInputOrientation } from '../props/RangeInput'
import type { StyleTheme, Theme } from '../theme/themes'

// --- Geometry -----------------------------------------------------------------

// How thick the rail is, by size - in `theme.space` steps.
const RAIL: Record<string, 0.25 | 0.5 | 0.75> = { sm: 0.25, md: 0.5, lg: 0.75 }

/** How thick the rail is for a size: a step of `theme.space`. */
export const rangeInputRailThickness = (theme: StyleTheme, size: string) =>
  theme.space[RAIL[size] ?? 0.5]

/** What every part of the slider reads: its size and its direction. */
export interface RangeInputAxisStyleProps {
  size: keyof Theme['sizes']
  orientation: RangeInputOrientation
}

/**
 * The centering of a label along a horizontal rail, from its start edge: right to left it goes the
 * other way. Each platform writes it with the engine's `dir()`.
 */
export const rangeInputCenteredTranslate = { ltr: 'translateX(-50%)', rtl: 'translateX(50%)' }

// --- Root ---------------------------------------------------------------------

/** What the styles of the root read: its resolved props. */
export interface RangeInputRootStyleProps
  extends
    SpaceProps,
    Pick<LayoutProps, 'width' | 'height' | 'minWidth' | 'maxWidth' | 'minHeight' | 'maxHeight'>,
    RangeInputAxisStyleProps {
  isDisabled: boolean
}

export const rangeInputShouldForwardProp = createShouldForwardProp([
  ...props,
  'size',
  'orientation',
  'isDisabled',
])

/** The style props of the root: its space, and its width and height. */
export const rangeInputSystemProps = [
  space,
  system({
    width: true,
    height: true,
    minWidth: true,
    maxWidth: true,
    minHeight: true,
    maxHeight: true,
  }),
]

export const rangeInputRootStyles = ({
  theme,
  size,
  orientation,
  isDisabled,
}: RangeInputRootStyleProps & { theme: StyleTheme }) => {
  const thumb = theme.icon[size]
  const isVertical = orientation === 'vertical'
  return {
    position: 'relative',
    display: 'block',
    boxSizing: 'border-box',
    // Along a column, such as a FormControl's, a horizontal slider takes the whole width.
    ...(!isVertical && { alignSelf: 'stretch' }),
    // The thumbs hang half their width over the ends; this room keeps them inside the layout.
    ...(isVertical
      ? { width: thumb, height: '12rem', marginBlock: `calc(${thumb} / 2)` }
      : { height: thumb, marginInline: `calc(${thumb} / 2)` }),
    // The pointer is the slider's: a touch drags a thumb, not the page.
    touchAction: 'none',
    userSelect: 'none',
    cursor: 'pointer',
    ...(isDisabled && { opacity: 0.5, cursor: 'not-allowed', pointerEvents: 'none' as const }),
  }
}

// --- Rail and track -----------------------------------------------------------

/** What the styles of the rail read. */
export interface RangeInputRailStyleProps extends RangeInputAxisStyleProps {
  color: keyof Theme['palette']
  isInverted: boolean
}

export const rangeInputRailShouldForwardProp = createShouldForwardProp([
  'size',
  'orientation',
  'color',
  'isInverted',
])

export const rangeInputRailStyles = ({
  theme,
  size,
  orientation,
  color,
  isInverted,
}: RangeInputRailStyleProps & { theme: StyleTheme }) => {
  const thickness = rangeInputRailThickness(theme, size)
  // Inverted, the rail is the line and the track the gap between the thumbs. Unfilled, it is the
  // controls' track, as a Switch that is off.
  const fill = isInverted ? get(theme, `palette.${color}.main`) : get(theme, 'control.track')
  return {
    position: 'absolute',
    borderRadius: theme.radii.sm,
    backgroundColor: fill,
    ...(orientation === 'vertical'
      ? {
          top: 0,
          bottom: 0,
          insetInlineStart: '50%',
          width: thickness,
          marginInlineStart: `calc(${thickness} / -2)`,
        }
      : {
          insetInlineStart: 0,
          insetInlineEnd: 0,
          top: '50%',
          height: thickness,
          marginTop: `calc(${thickness} / -2)`,
        }),
  }
}

/** What the styles of the track read. */
export interface RangeInputTrackStyleProps extends RangeInputRailStyleProps {
  isDragging: boolean
  /** Where the line starts, and how long it is, in percent along the rail: live values, so a drag writes no rule. */
  from: LiveValue
  span: LiveValue
}

export const rangeInputTrackShouldForwardProp = createShouldForwardProp([
  'size',
  'orientation',
  'color',
  'isInverted',
  'isDragging',
  'from',
  'span',
])

export const rangeInputTrackStyles = ({
  theme,
  size,
  orientation,
  color,
  isInverted,
  isDragging,
  from,
  span,
}: RangeInputTrackStyleProps & { theme: StyleTheme }) => {
  const thickness = rangeInputRailThickness(theme, size)
  const fill = isInverted ? get(theme, 'control.track') : get(theme, `palette.${color}.main`)
  return {
    position: 'absolute',
    borderRadius: theme.radii.sm,
    backgroundColor: fill,
    // Following a drag, the line moves with the pointer, not after it.
    ...(isDragging
      ? { transition: 'none' }
      : transitions(
          ['inset', 'width', 'height'].map((property) =>
            transition({ property, duration: 100, easing: 'ease' })
          )
        )),
    '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
    ...(orientation === 'vertical'
      ? {
          bottom: from,
          height: span,
          insetInlineStart: '50%',
          width: thickness,
          marginInlineStart: `calc(${thickness} / -2)`,
        }
      : {
          insetInlineStart: from,
          width: span,
          top: '50%',
          height: thickness,
          marginTop: `calc(${thickness} / -2)`,
        }),
  }
}

// --- Marks --------------------------------------------------------------------

// The thumbs and marks sit along the rail by percent - from the start edge, or the bottom.
const place = (orientation: RangeInputOrientation, percent: number) =>
  orientation === 'vertical' ? { bottom: `${percent}%` } : { insetInlineStart: `${percent}%` }

/** What the styles of a mark read. */
export interface RangeInputMarkStyleProps extends RangeInputAxisStyleProps {
  color: keyof Theme['palette']
  isActive: boolean
  /** Along the rail, from the start edge or the bottom. */
  percent: number
}

export const rangeInputMarkShouldForwardProp = createShouldForwardProp([
  'size',
  'orientation',
  'color',
  'isActive',
  'percent',
])

export const rangeInputMarkStyles = ({
  theme,
  size,
  orientation,
  color,
  isActive,
  percent,
}: RangeInputMarkStyleProps & { theme: StyleTheme }) => {
  const thickness = rangeInputRailThickness(theme, size)
  return {
    position: 'absolute',
    ...place(orientation, percent),
    pointerEvents: 'none',
    opacity: isActive ? 0.5 : 1,
    backgroundColor: isActive
      ? get(theme, `palette.${color}.contrastText`)
      : get(theme, 'text.disabled'),
    ...(orientation === 'vertical'
      ? {
          insetInlineStart: '50%',
          width: thickness,
          height: 2,
          marginInlineStart: `calc(${thickness} / -2)`,
          marginBottom: -1,
        }
      : {
          top: '50%',
          width: 2,
          height: thickness,
          marginTop: `calc(${thickness} / -2)`,
          marginInlineStart: -1,
        }),
  }
}

export const rangeInputMarkLabelShouldForwardProp = createShouldForwardProp([
  'size',
  'orientation',
  'percent',
])

/**
 * A mark's label, under it - but, along a horizontal rail, its centering, which has a side
 * (`rangeInputCenteredTranslate`).
 */
export const rangeInputMarkLabelStyles = ({
  theme,
  size,
  orientation,
  percent,
}: RangeInputAxisStyleProps & { theme: StyleTheme; percent: number }) => {
  const thumb = theme.icon[size]
  return {
    position: 'absolute',
    ...place(orientation, percent),
    pointerEvents: 'none',
    whiteSpace: 'nowrap',
    fontSize: theme.fontSizes[0],
    color: get(theme, 'text.secondary'),
    ...(orientation === 'vertical'
      ? { insetInlineStart: `calc(50% + ${thumb})`, transform: 'translateY(50%)' }
      : { top: `calc(50% + ${thumb})` }),
  }
}

// --- Thumb --------------------------------------------------------------------

/** What the styles of a thumb read. */
export interface RangeInputThumbStyleProps extends RangeInputAxisStyleProps {
  color: keyof Theme['palette']
  isActive: boolean
  isPassive: boolean
  /** How far along the rail the thumb is, from the start edge or the bottom: a live value, so a drag writes no rule. */
  place: LiveValue
  /** The thumb that was used last is over the others. */
  isLastUsed: boolean
}

export const rangeInputThumbShouldForwardProp = createShouldForwardProp([
  'size',
  'orientation',
  'color',
  'isActive',
  'isPassive',
  'place',
  'isLastUsed',
])

export const rangeInputThumbStyles = ({
  theme,
  size,
  orientation,
  color,
  isActive,
  isPassive,
  place: at,
  isLastUsed,
}: RangeInputThumbStyleProps & { theme: StyleTheme }) => {
  const thumb = theme.icon[size]
  const main = get(theme, `palette.${color}.main`)
  // A Switch's thumb's shadow, under the ring a pressed or a hovered thumb takes.
  const shadow = controlThumbShadow(theme)
  return {
    position: 'absolute',
    boxSizing: 'border-box',
    width: thumb,
    height: thumb,
    borderRadius: '50%',
    backgroundColor: main,
    // While another thumb is pressed this one is out of the way - and shows no label on hover.
    ...(isPassive && { pointerEvents: 'none' }),
    ...(isLastUsed && { zIndex: 1 }),
    boxShadow: isActive ? `0 0 0 ${theme.space[1]} ${alpha(main, 0.2)},${shadow}` : shadow,
    ...transition({ property: 'box-shadow', duration: 150, easing: 'ease' }),
    '&:hover': { boxShadow: `0 0 0 ${theme.space[1]} ${alpha(main, 0.16)},${shadow}` },
    '&:has(input:focus-visible)': {
      outline: `${theme.borderWidths.base} solid ${main}`,
      outlineOffset: theme.space[0.5],
    },
    '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
    ...(orientation === 'vertical'
      ? {
          bottom: at,
          insetInlineStart: '50%',
          marginInlineStart: `calc(${thumb} / -2)`,
          marginBottom: `calc(${thumb} / -2)`,
        }
      : {
          insetInlineStart: at,
          top: '50%',
          marginTop: `calc(${thumb} / -2)`,
          marginInlineStart: `calc(${thumb} / -2)`,
        }),
  }
}

export const rangeInputInputShouldForwardProp = createShouldForwardProp(['orientation'])

export const rangeInputInputStyles = ({ orientation }: { orientation: RangeInputOrientation }) => ({
  // Over the thumb, so a screen reader's focus box is the thumb's - drawn by it, not by the input.
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  margin: 0,
  padding: 0,
  opacity: 0,
  pointerEvents: 'none',
  ...(orientation === 'vertical' && { writingMode: 'vertical-lr' as const }),
})

export const rangeInputValueLabelShouldForwardProp = createShouldForwardProp([
  'color',
  'orientation',
  'isOpen',
])

/**
 * A thumb's value label, over it or beside it - but, over a horizontal rail, its centering, which has
 * a side (`rangeInputCenteredTranslate`).
 */
export const rangeInputValueLabelStyles = ({
  theme,
  color,
  orientation,
  isOpen,
}: {
  theme: StyleTheme
  color: keyof Theme['palette']
  orientation: RangeInputOrientation
  isOpen: boolean
}) => ({
  position: 'absolute',
  pointerEvents: 'none',
  whiteSpace: 'nowrap',
  padding: `${theme.space[0.25]} ${theme.space[1]}`,
  borderRadius: theme.radii.sm,
  fontSize: theme.fontSizes[0],
  lineHeight: 1.4,
  color: get(theme, `palette.${color}.contrastText`),
  backgroundColor: get(theme, `palette.${color}.main`),
  visibility: isOpen ? 'visible' : 'hidden',
  ...(orientation === 'vertical'
    ? {
        insetInlineStart: '100%',
        top: '50%',
        marginInlineStart: theme.space[1],
        transform: 'translateY(-50%)',
      }
    : {
        bottom: '100%',
        insetInlineStart: '50%',
        marginBottom: theme.space[1],
      }),
})

// --- The values: of the thumbs, of the keys and of a point ----------------------

/** How far along the range a value is, as a percent. */
export function valueToPercent(value: number, min: number, max: number): number {
  return max === min ? 0 : ((value - min) * 100) / (max - min)
}

/** The value a fraction of the way along the range is. */
export function fractionToValue(fraction: number, min: number, max: number): number {
  return (max - min) * fraction + min
}

const ascending = (a: number, b: number) => a - b

/**
 * The thumbs' values, sorted and clamped to the range - one for a number, each for an array. An
 * empty array has no thumb to draw or move, so it is one thumb at `min`, as no value is.
 */
export function normalizeValues(value: number | readonly number[], min: number, max: number) {
  const list = typeof value === 'number' ? [value] : [...value].sort(ascending)
  return (list.length === 0 ? [min] : list).map((entry) => clamp(entry, min, max))
}

/** The marks: one at every step for `true`, the ones given, or none. */
export function getMarks<Label>(
  marks: boolean | readonly RangeInputMark<Label>[] | undefined,
  step: number | null,
  min: number,
  max: number
): readonly RangeInputMark<Label>[] {
  if (marks === true && step !== null) {
    // The count is rounded to 12 digits first: 0.3 / 0.1 is 2.9999999999999996, not 3.
    const steps = Math.floor(Number(((max - min) / step).toPrecision(12)))
    return Array.from({ length: steps + 1 }, (_, index) => ({
      value: snapToStep(min + step * index, step, min),
    }))
  }
  return Array.isArray(marks) ? marks : []
}

/** The index of the value nearest `target` - the preferred one when it is as near as the nearest. */
export function findClosest(values: readonly number[], target: number, preferredIndex = -1) {
  let closest = 0
  values.forEach((value, index) => {
    if (Math.abs(target - value) <= Math.abs(target - values[closest])) closest = index
  })
  return preferredIndex >= 0 && values[preferredIndex] === values[closest]
    ? preferredIndex
    : closest
}

export interface MovedThumb {
  values: number[]
  /** Where the moved thumb is now - another place when it passed a neighbour. */
  index: number
}

/**
 * Moves one thumb to a value. Passing a neighbour swaps their places, the values staying sorted;
 * without `shouldSwap` the thumb stops at its neighbour instead.
 */
export function moveThumb(
  values: readonly number[],
  index: number,
  target: number,
  shouldSwap: boolean
): MovedThumb {
  const bounded = shouldSwap
    ? target
    : clamp(
        target,
        values[index - 1] ?? Number.NEGATIVE_INFINITY,
        values[index + 1] ?? Number.POSITIVE_INFINITY
      )
  const moved = values.map((value, place) => (place === index ? bounded : value)).sort(ascending)
  return { values: moved, index: shouldSwap ? moved.indexOf(bounded) : index }
}

export function areValuesEqual(a: readonly number[], b: readonly number[]): boolean {
  return a.length === b.length && a.every((value, index) => value === b[index])
}

const KEYS = new Set([
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'PageUp',
  'PageDown',
  'Home',
  'End',
])

/** Whether the slider takes the key. */
export const isRangeKey = (key: string) => KEYS.has(key)

export interface KeyParams {
  key: string
  shiftKey: boolean
  value: number
  /** The step, or `null` for the marks alone. */
  step: number | null
  shiftStep: number
  min: number
  max: number
  isRtl: boolean
  marks: readonly RangeInputMark[]
}

// The keys that go up - to a greater value - and down, the arrows' horizontal ones by direction.
const upKeys = (isRtl: boolean) => ['ArrowUp', isRtl ? 'ArrowLeft' : 'ArrowRight', 'PageUp', 'End']
const downKeys = (isRtl: boolean) => [
  'ArrowDown',
  isRtl ? 'ArrowRight' : 'ArrowLeft',
  'PageDown',
  'Home',
]

// With no step, a key goes to the next mark the way it points, and stops at the last: Home and
// End go to the first and the last.
function getMarkValue({ key, value, isRtl, marks }: KeyParams): number | null {
  const values = marks.map((mark) => mark.value)
  if (values.length === 0) return null
  if (key === 'Home') return values[0]
  if (key === 'End') return values.at(-1)!
  if (downKeys(isRtl).includes(key))
    return [...values].reverse().find((mark) => mark < value) ?? values[0]
  return values.find((mark) => mark > value) ?? values.at(-1)!
}

/** The value a key moves a thumb to - `null` when the key moves nothing. */
export function getKeyValue(params: KeyParams): number | null {
  const { key, shiftKey, value, step, shiftStep, min, max, isRtl } = params
  if (!isRangeKey(key)) return null
  if (step === null) return getMarkValue(params)
  if (key === 'Home') return min
  if (key === 'End') return max
  // The page keys step by the large step; the arrows by the step, or the large one with Shift.
  const isPage = key === 'PageUp' || key === 'PageDown'
  const size = isPage || shiftKey ? shiftStep : step
  const direction = upKeys(isRtl).includes(key) ? 1 : -1
  return clamp(addExact(value, direction * size), min, max)
}

export interface PointParams {
  x: number
  y: number
  rect: { left: number; bottom: number; width: number; height: number }
  orientation: RangeInputOrientation
  isRtl: boolean
  min: number
  max: number
  step: number | null
  marks: readonly RangeInputMark[]
}

/** The value under a point - along the box, snapped to the step or the nearest mark. */
export function getValueAtPoint({
  x,
  y,
  rect,
  orientation,
  isRtl,
  min,
  max,
  step,
  marks,
}: PointParams): number | null {
  const length = orientation === 'vertical' ? rect.height : rect.width
  // A box with no size - not laid out - has no place for the point to be.
  if (length === 0) return null
  let fraction = orientation === 'vertical' ? (rect.bottom - y) / length : (x - rect.left) / length
  if (orientation === 'horizontal' && isRtl) fraction = 1 - fraction
  const raw = fractionToValue(fraction, min, max)
  if (step !== null) return clamp(snapToStep(raw, step, min), min, max)
  const markValues = marks.map((mark) => mark.value)
  if (markValues.length === 0) return clamp(raw, min, max)
  return clamp(markValues[findClosest(markValues, raw)], min, max)
}

/** Whether a mark is lit: while the track - or, inverted, its gap - covers it. */
export function isRangeMarkActive(
  mark: number,
  values: readonly number[],
  { track, isRange }: { track: 'normal' | false | 'inverted'; isRange: boolean }
) {
  if (track === false) return false
  const isInverted = track === 'inverted'
  const covered = mark >= values[0] && mark <= values.at(-1)!
  return isRange || isInverted ? covered !== isInverted : mark <= values[0]
}
