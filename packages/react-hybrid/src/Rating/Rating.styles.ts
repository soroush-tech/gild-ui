import { roundToPrecision } from '@gild-ui/core/utils'
import { getRatingIconColor } from '@gild-ui/shared/styles/Rating'
import type { Theme } from '@gild-ui/shared/theme/themes'
import { transition, type SharedStyleFunction, type StyleTheme } from '../engine/styleEngine'

// The styles and the arithmetic of Rating: a row of items, each the room of an icon, drawn empty with
// its filled part over it from its start edge (the whole of it, a part, or none), and a step over each
// part a press chooses. On the web each step is a label round a hidden radio, the row follows the mouse,
// and the keyboard's ring goes round the focused step.

/** What the styles of the root read: its resolved props. */
export interface RatingRootProps {
  size: keyof Theme['sizes']
  color: keyof Theme['palette']
  isDisabled: boolean
  isReadOnly: boolean
  isInField: boolean
}

/** What the styles of an item read: its size, and whether it is the one the pointer is on. */
export interface RatingItemProps {
  size: keyof Theme['sizes']
  isActive: boolean
}

/** What the styles of the filled part of an item read: how much of it the rating covers. */
export interface RatingFillProps {
  cover: number
}

/** What the styles of the box of an icon read: its size, and what its color is of. */
export interface RatingIconProps {
  size: keyof Theme['sizes']
  color: keyof Theme['palette']
  isFilled: boolean
  isError: boolean
}

/** What the styles of a step read: where it starts and how wide it is, as fractions of its item, and its ring. */
export interface RatingStepProps {
  from: number
  span: number
  color: keyof Theme['palette']
  /** `'none'` for the web's "no rating" radio, over the whole row, which takes no pointer. */
  pointerEvents: 'auto' | 'none'
}

/**
 * The row: in a line on the web (a block in a field, under its label), at the start of its column on a
 * phone; dimmed when disabled, and taking no pointer when disabled or read only. The web sets the font
 * size a custom icon of `1em` takes.
 */
export const ratingRootStyles: SharedStyleFunction<StyleTheme, RatingRootProps> = ({
  theme,
  size,
  isDisabled,
  isReadOnly,
  isInField,
}) => {
  const isInert = isDisabled || isReadOnly
  return {
    flexDirection: 'row',
    position: 'relative',
    opacity: isDisabled ? 0.5 : 1,
    pointerEvents: isInert ? 'none' : 'auto',
    native: { alignSelf: 'flex-start' },
    web: {
      display: isInField ? 'flex' : 'inline-flex',
      width: 'min-content',
      fontSize: theme.icon[size],
      lineHeight: 1,
      cursor: isReadOnly ? 'default' : 'pointer',
      ...(isDisabled && { cursor: 'not-allowed' }),
    },
  }
}

/**
 * An item: the room of an icon, grown while the pointer (a finger on a phone) is on it, over 200 ms: the
 * web's CSS eases it, a phone's motion driver too, each at once for a user who asked for less motion. Its
 * motion is named in an object style first (`namesMotion`), so a phone draws it as an animated view from
 * its first render.
 */
export const ratingItemStyles: SharedStyleFunction<StyleTheme, RatingItemProps> = ({
  theme,
  size,
  isActive,
}) => ({
  display: 'flex',
  position: 'relative',
  flexShrink: 0,
  width: theme.icon[size],
  height: theme.icon[size],
  transform: isActive ? 'scale(1.2)' : 'scale(1)',
  ...transition({ property: 'transform', duration: 200 }),
  web: { '@media (prefers-reduced-motion: reduce)': { transition: 'none' } },
})

/** The filled part of an item: from its start edge, as wide as the rating covers of it. */
export const ratingFillStyles: SharedStyleFunction<StyleTheme, RatingFillProps> = ({ cover }) => ({
  display: 'flex',
  position: 'absolute',
  top: 0,
  bottom: 0,
  insetInlineStart: 0,
  width: `${cover * 100}%`,
  overflow: 'hidden',
})

/** The color of an icon: filled in the rating's color; empty quiet, or in the error color. */
export const ratingTone = (
  theme: Pick<StyleTheme, 'palette' | 'text'>,
  state: Pick<RatingIconProps, 'color' | 'isFilled' | 'isError'>
): string => getRatingIconColor(theme, state)

/** The box of an icon: the room of an item, whatever the part of it shown, in its color on the web. */
export const ratingIconStyles: SharedStyleFunction<StyleTheme, RatingIconProps> = ({
  theme,
  size,
  ...state
}) => ({
  display: 'flex',
  flexShrink: 0,
  width: theme.icon[size],
  height: theme.icon[size],
  pointerEvents: 'none',
  web: { color: ratingTone(theme, state) },
})

/** A step: over its part of the item, with the keyboard's ring round it on the web. */
export const ratingStepStyles: SharedStyleFunction<StyleTheme, RatingStepProps> = ({
  theme,
  from,
  span,
  color,
  pointerEvents,
}) => ({
  position: 'absolute',
  top: 0,
  bottom: 0,
  insetInlineStart: `${from * 100}%`,
  width: `${span * 100}%`,
  pointerEvents,
  web: {
    display: 'block',
    cursor: 'inherit',
    '&:has(input:focus-visible)': {
      outlineWidth: theme.borderWidths.base,
      outlineStyle: 'solid',
      outlineColor: theme.palette[color].main,
      outlineOffset: theme.borderWidths.thin,
    },
  },
})

/** How much of the item `itemValue` the rating shown covers: all of it, a part, or none. */
export const ratingCover = (itemValue: number, shown: number, highlightSelectedOnly: boolean) => {
  const covered = Math.min(Math.max(shown - (itemValue - 1), 0), 1)
  return !highlightSelectedOnly || Math.ceil(shown) === itemValue ? covered : 0
}

/**
 * Where a step of the screen reader takes the rating, from `rounded`, up (`1`) or down (`-1`): by the
 * precision, no higher than `max`; below the first step is none only when a "no rating" is named, as
 * the web's keys reach its radio. `undefined` where it goes nowhere.
 */
export const ratingStepTo = (
  rounded: number | null,
  direction: 1 | -1,
  precision: number,
  max: number,
  hasEmpty: boolean
): number | null | undefined => {
  const next = roundToPrecision((rounded ?? 0) + direction * precision, precision)!
  if (next > max) return undefined
  if (next >= precision) return next
  return hasEmpty && rounded !== null ? null : undefined
}
