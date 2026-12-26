import { transition } from '@umber-style/motion'
import type { SpaceProps } from '@soroush.tech/styled-system'
import { createShouldForwardProp, props } from './shouldForwardProp'
import { get, space } from '@soroush.tech/styled-system'
import { clamp, roundToPrecision } from '@gild-ui/core/utils'
import type { StyleTheme, Theme } from '../theme/themes'

// --- Root ---------------------------------------------------------------------

/** What the styles of the root read: its resolved props. */
export interface RatingRootStyleProps extends SpaceProps {
  size: keyof Theme['sizes']
  color: keyof Theme['palette']
  isDisabled: boolean
  isReadOnly: boolean
  isInField: boolean
}

export const ratingShouldForwardProp = createShouldForwardProp([
  ...props,
  'size',
  'color',
  'isDisabled',
  'isReadOnly',
  'isInField',
])

/** The style props of the root: its space. */
export const ratingSystemProps = [space]

export const ratingRootStyles = ({
  theme,
  size,
  isDisabled,
  isReadOnly,
  isInField,
}: RatingRootStyleProps & { theme: StyleTheme }) => ({
  // In a field it is a block, under its label; otherwise it sits in a line, among text or icons.
  display: isInField ? 'flex' : 'inline-flex',
  position: 'relative',
  width: 'min-content',
  fontSize: theme.icon[size],
  lineHeight: 1,
  cursor: isReadOnly ? 'default' : 'pointer',
  ...(isDisabled && { opacity: 0.5, cursor: 'not-allowed' }),
  // A display and a disabled rating take no pointer, so the hover never moves.
  ...((isDisabled || isReadOnly) && { pointerEvents: 'none' as const }),
})

// --- Items --------------------------------------------------------------------

const focusRing = (theme: StyleTheme, color: keyof Theme['palette']) => {
  const main = get(theme, `palette.${color}.main`)
  return {
    outline: `${theme.borderWidths.base} solid ${main}`,
    outlineOffset: theme.borderWidths.thin,
  }
}

/** What the styles of an item read. */
export interface RatingItemStyleProps {
  color: keyof Theme['palette']
  /** The part of the icon a step of a fractional item shows, as a percent. */
  partialWidth?: string
}

export const ratingItemShouldForwardProp = createShouldForwardProp(['color', 'partialWidth'])

export const ratingItemStyles = ({
  theme,
  color,
  partialWidth,
}: RatingItemStyleProps & { theme: StyleTheme }) => ({
  display: 'block',
  position: 'relative',
  cursor: 'inherit',
  '&:has(input:focus-visible)': focusRing(theme, color),
  // A step of a fractional item shows just its own part of the icon.
  ...(partialWidth && { width: partialWidth, overflow: 'hidden', position: 'absolute' }),
})

export const ratingEmptyLabelShouldForwardProp = createShouldForwardProp(['color'])

// The "no rating" radio has no item of its own: its ring is drawn round the whole rating.
export const ratingEmptyLabelStyles = ({
  theme,
  color,
}: {
  theme: StyleTheme
  color: keyof Theme['palette']
}) => ({
  position: 'absolute',
  inset: 0,
  pointerEvents: 'none',
  '&:has(input:focus-visible)': focusRing(theme, color),
})

/** The radios and their names: heard by a screen reader and reached by the keys, not seen. */
export const ratingVisuallyHidden = {
  position: 'absolute' as const,
  width: 1,
  height: 1,
  margin: -1,
  padding: 0,
  border: 0,
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap' as const,
}

/** What the styles of an item's icon read. */
export interface RatingIconStyleProps {
  color: keyof Theme['palette']
  isFilled: boolean
  isActive: boolean
  isError: boolean
}

export const ratingIconShouldForwardProp = createShouldForwardProp([
  'color',
  'isFilled',
  'isActive',
  'isError',
])

/** A filled item is in the rating's color; an empty one is quiet, or in the error color. */
export const getRatingIconColor = (
  theme: Pick<Theme, 'palette' | 'text'>,
  { color, isFilled, isError }: Pick<RatingIconStyleProps, 'color' | 'isFilled' | 'isError'>
) => {
  if (isFilled) return get(theme, `palette.${color}.main`)
  if (isError) return get(theme, 'palette.error.main')
  return get(theme, 'text.disabled')
}

const activeTransform = (isActive: boolean) => (isActive ? 'scale(1.2)' : 'none')

export const ratingIconStyles = ({
  theme,
  ...style
}: RatingIconStyleProps & { theme: StyleTheme }) => ({
  display: 'flex',
  flexShrink: 0,
  // As wide as its icon, whatever its label's room: a half-step's label clips it, not squeezes it.
  width: 'max-content',
  // The pointer is the rating's, not the icon's: it keeps hovering as it crosses an item.
  pointerEvents: 'none',
  color: getRatingIconColor(theme, style),
  ...transition({ property: 'transform', duration: 200 }),
  transform: activeTransform(style.isActive),
  '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
})

export const ratingDecimalShouldForwardProp = createShouldForwardProp(['isActive'])

// A fractional item: one icon's room shared by the steps in it, each labelling its own part.
export const ratingDecimalStyles = ({ isActive }: { isActive: boolean }) => ({
  position: 'relative',
  display: 'flex',
  ...transition({ property: 'transform', duration: 200 }),
  transform: activeTransform(isActive),
  '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
})

// --- The rating: its value, its steps and the pointer -------------------------

/** Nothing hovered or focused. */
export const RATING_NONE = -1

/** The rating a radio stands for: none for the "no rating" radio, whose value is empty. */
export const parseRating = (raw: string) => (raw === '' ? null : Number.parseFloat(raw))

/**
 * What shows: the focused item, else the rating. A hover moves the focus to its value too, so the
 * pointer's item is the one shown while it is on the rating.
 */
export const getRatingDisplayValue = (focus: number, rounded: number | null) =>
  focus === RATING_NONE ? rounded : focus

export interface HoverValueParams {
  /** How far along the rating's length the pointer is - from its start edge. */
  offset: number
  width: number
  max: number
  precision: number
}

/** The value under the pointer: along the width, rounded to a step, between one step and `max`. */
export function getHoverValue({ offset, width, max, precision }: HoverValueParams): number {
  const raw = max * (offset / width) + precision / 2
  return clamp(roundToPrecision(raw, precision)!, precision, max)
}

/** Whether an item is filled: every one up to what shows, or that one alone. */
export const isRatingFilled = (itemValue: number, shown: number, highlightSelectedOnly: boolean) =>
  highlightSelectedOnly ? itemValue === shown : itemValue <= shown

/** One step of an item: the value it stands for, and - a step of a fractional item but its last - the part of the icon it shows. */
export interface RatingStep {
  value: number
  partialWidth?: string
}

/**
 * The steps of the item `itemValue`: itself, at a precision of 1 or more; below 1, the steps in it,
 * each showing its own part of the icon while it is the one shown.
 */
export function getRatingSteps(
  itemValue: number,
  precision: number,
  displayValue: number | null
): RatingStep[] {
  if (precision >= 1) return [{ value: itemValue }]
  const count = Math.round(1 / precision)
  return Array.from({ length: count }, (_, step) => {
    const value = roundToPrecision(itemValue - 1 + (step + 1) * precision, precision)!
    if (step === count - 1) return { value }
    const partialWidth = value === displayValue ? `${(step + 1) * precision * 100}%` : '0%'
    return { value, partialWidth }
  })
}
