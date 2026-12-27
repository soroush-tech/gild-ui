import { dir } from '@umber-style/rtl'
import type { RangeInputOrientation } from '@gild-ui/shared/props/RangeInput'
import { rangeInputCenteredTranslate } from '@gild-ui/shared/styles/RangeInput'
import type { Theme } from '@gild-ui/shared/theme/themes'
import {
  alpha,
  divide,
  multiply,
  negate,
  transition,
  transitions,
  type SharedStyleFunction,
  type SharedStyleObject,
  type StyleTheme,
} from '../engine/styleEngine'
import type { LivePercent } from '../base'
import { controlThumbShadowStyle } from '../base/elevation'

type Palette = keyof Theme['palette']

/** What every part of the slider reads: its size and its direction. */
export interface RangeInputAxisProps {
  size: keyof Theme['sizes']
  orientation: RangeInputOrientation
}

/** What the root reads. */
export interface RangeInputRootStyleProps extends RangeInputAxisProps {
  isDisabled: boolean
}

/** What the rail reads. */
export interface RangeInputRailStyleProps extends RangeInputAxisProps {
  color: Palette
  isInverted: boolean
}

/** What the track reads: where it starts and how long it is, in percent along the rail. */
export interface RangeInputTrackStyleProps extends RangeInputRailStyleProps {
  isDragging: boolean
  from: LivePercent
  span: LivePercent
}

/** What a mark reads. */
export interface RangeInputMarkStyleProps extends RangeInputAxisProps {
  color: Palette
  isActive: boolean
  /** Along the rail, from the start edge or the bottom. */
  percent: number
}

/** What a mark's label reads. */
export interface RangeInputMarkLabelStyleProps extends RangeInputAxisProps {
  percent: number
}

/** What a thumb reads. */
export interface RangeInputThumbStyleProps extends RangeInputAxisProps {
  color: Palette
  isActive: boolean
  /** Another thumb is pressed: this one takes no pointer. */
  isPassive: boolean
  /** How far along the rail the thumb is, from the start edge or the bottom. */
  place: LivePercent
  /** The thumb that was used last is over the others. */
  isLastUsed: boolean
  /** Its value label shows under the pointer and with the focus, on the web (`valueLabel="auto"`). */
  showsLabelOnHover: boolean
}

/** What a value label reads. */
export interface RangeInputValueLabelStyleProps {
  color: Palette
  orientation: RangeInputOrientation
  isOpen: boolean
}

// How thick the rail is, by size: a step of `theme.space`; a size a theme adds takes the `md` one.
const RAIL: Record<string, 0.25 | 0.5 | 0.75> = { sm: 0.25, md: 0.5, lg: 0.75 }
const thicknessOf = (theme: StyleTheme, size: string) => theme.space[RAIL[size] ?? 0.5]

/**
 * The side of a thumb, `theme.icon` of the size, and its half: what the thumbs hang over the ends, and
 * what centres a thumb on its place.
 */
const thumbOf = (theme: StyleTheme, size: keyof Theme['sizes']) => {
  // A size a theme adds, which has no icon size of its own, takes the `md` one.
  const side = theme.icon[size] ?? theme.icon.md
  return { side, half: divide(side, 2) }
}

/** Where a mark, a label or a thumb sits along the rail: from the start edge, or the bottom. */
const placeAt = (orientation: RangeInputOrientation, at: LivePercent): SharedStyleObject =>
  orientation === 'vertical' ? { bottom: at } : { insetInlineStart: at }

/** A line across the middle of the root, along its axis: the rail, the track, a mark. */
const across = (
  orientation: RangeInputOrientation,
  thickness: number,
  length: number | LivePercent
): SharedStyleObject =>
  orientation === 'vertical'
    ? {
        insetInlineStart: '50%',
        width: thickness,
        height: length,
        marginInlineStart: negate(divide(thickness, 2)),
      }
    : { top: '50%', height: thickness, width: length, marginTop: negate(divide(thickness, 2)) }

/**
 * The root: the room of the rail, a horizontal one stretched along a column, a vertical one `12rem`
 * high; the thumbs hang half their side over the ends, and it keeps that room. The pointer is the
 * slider's on the web: a touch drags a thumb, not the page.
 */
export const rangeInputRootStyles: SharedStyleFunction<StyleTheme, RangeInputRootStyleProps> = ({
  theme,
  size,
  orientation,
  isDisabled,
}) => {
  const { side, half } = thumbOf(theme, size)
  const isVertical = orientation === 'vertical'
  return {
    position: 'relative',
    boxSizing: 'border-box',
    userSelect: 'none',
    cursor: 'pointer',
    ...(isVertical
      ? { width: side, marginTop: half, marginBottom: half }
      : { alignSelf: 'stretch', height: side, marginLeft: half, marginRight: half }),
    ...(isDisabled && { opacity: 0.5, pointerEvents: 'none' }),
    web: {
      display: 'block',
      touchAction: 'none',
      ...(isVertical && { height: '12rem' }),
      ...(isDisabled && { cursor: 'not-allowed' }),
    },
    native: isVertical ? { height: 192 } : {},
  }
}

/**
 * The rail: a line along the whole root in the controls' track, as a Switch that is off; inverted, it is
 * the colour and the track the gap.
 */
export const rangeInputRailStyles: SharedStyleFunction<StyleTheme, RangeInputRailStyleProps> = ({
  theme,
  size,
  orientation,
  color,
  isInverted,
}) => ({
  position: 'absolute',
  pointerEvents: 'none',
  borderRadius: theme.radii.sm,
  backgroundColor: isInverted ? theme.palette[color].main : theme.control.track,
  ...(orientation === 'vertical' ? { top: 0 } : { insetInlineStart: 0 }),
  ...across(orientation, thicknessOf(theme, size), '100%'),
})

/** The track: the line from the start (or the first thumb) to the last thumb, which follows a drag. */
export const rangeInputTrackStyles: SharedStyleFunction<StyleTheme, RangeInputTrackStyleProps> = ({
  theme,
  size,
  orientation,
  color,
  isInverted,
  isDragging,
  from,
  span,
}) => ({
  position: 'absolute',
  pointerEvents: 'none',
  borderRadius: theme.radii.sm,
  backgroundColor: isInverted ? theme.control.track : theme.palette[color].main,
  ...placeAt(orientation, from),
  ...across(orientation, thicknessOf(theme, size), span),
  // Following a drag, the line moves with the pointer, not after it.
  web: {
    ...(isDragging
      ? { transition: 'none' }
      : transitions(
          ['inset', 'width', 'height'].map((property) =>
            transition({ property, duration: 100, easing: 'ease' })
          )
        )),
    '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
  },
})

/** A mark: a tick across the rail, lit while the track covers it. */
export const rangeInputMarkStyles: SharedStyleFunction<StyleTheme, RangeInputMarkStyleProps> = ({
  theme,
  size,
  orientation,
  color,
  isActive,
  percent,
}) => {
  const thickness = thicknessOf(theme, size)
  const isVertical = orientation === 'vertical'
  return {
    position: 'absolute',
    pointerEvents: 'none',
    opacity: isActive ? 0.5 : 1,
    backgroundColor: isActive ? theme.palette[color].contrastText : theme.text.disabled,
    ...placeAt(orientation, `${percent}%`),
    ...(isVertical
      ? {
          insetInlineStart: '50%',
          width: thickness,
          height: 2,
          marginInlineStart: negate(divide(thickness, 2)),
          marginBottom: -1,
        }
      : {
          top: '50%',
          width: 2,
          height: thickness,
          marginTop: negate(divide(thickness, 2)),
          marginInlineStart: -1,
        }),
  }
}

/**
 * A mark's label: a thumb's side under the rail (beside it when vertical), centred on its mark. The
 * web centres it by its own width, a phone in a box three thumbs wide.
 */
export const rangeInputMarkLabelStyles: SharedStyleFunction<
  StyleTheme,
  RangeInputMarkLabelStyleProps
> = ({ theme, size, orientation, percent }) => {
  const { side } = thumbOf(theme, size)
  const isVertical = orientation === 'vertical'
  return {
    position: 'absolute',
    pointerEvents: 'none',
    fontSize: theme.fontSizes[0],
    color: theme.text.secondary,
    ...placeAt(orientation, `${percent}%`),
    ...(isVertical
      ? { insetInlineStart: '50%', marginInlineStart: side }
      : { top: '50%', marginTop: side }),
    web: {
      whiteSpace: 'nowrap',
      transform: isVertical ? 'translateY(50%)' : dir(rangeInputCenteredTranslate),
    },
    native: isVertical
      ? { marginBottom: negate(divide(side, 4)) }
      : {
          width: multiply(side, 3),
          marginInlineStart: negate(multiply(side, 1.5)),
          textAlign: 'center',
        },
  }
}

/**
 * A thumb: a disc of the colour, centred on its place, over the others when it was used last. Pressed,
 * it takes a ring of its tint: an outline around it on the web (also under the pointer), a border of it
 * on a phone. The web's keyboard ring is a narrower outline of the colour while its input has the focus.
 * On a phone a thumb takes no touch: the root follows the finger.
 */
export const rangeInputThumbStyles: SharedStyleFunction<StyleTheme, RangeInputThumbStyleProps> = ({
  theme,
  size,
  orientation,
  color,
  isActive,
  isPassive,
  place,
  isLastUsed,
  showsLabelOnHover,
}) => {
  const { side, half } = thumbOf(theme, size)
  const main = theme.palette[color].main
  const isVertical = orientation === 'vertical'
  return {
    position: 'absolute',
    boxSizing: 'border-box',
    width: side,
    height: side,
    borderRadius: 9999,
    backgroundColor: main,
    ...(isLastUsed && { zIndex: 1 }),
    ...placeAt(orientation, place),
    marginInlineStart: negate(half),
    ...(isVertical
      ? { insetInlineStart: '50%', marginBottom: negate(half) }
      : { top: '50%', marginTop: negate(half) }),
    web: {
      // While another thumb is pressed this one is out of the way, and shows no label under the pointer.
      ...(isPassive && { pointerEvents: 'none' }),
      // The ring is an outline of the tint, a step of space wide, round as the thumb.
      outlineStyle: 'solid',
      outlineWidth: theme.space[1],
      outlineColor: isActive ? alpha(main, 0.2) : 'transparent',
      ...transition({ property: 'outline-color', duration: 150, easing: 'ease' }),
      '&:hover': { outlineColor: alpha(main, 0.16) },
      '&:has(input:focus-visible)': {
        outlineWidth: theme.borderWidths.base,
        outlineStyle: 'solid',
        outlineColor: main,
        outlineOffset: theme.space[0.5],
      },
      '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
      ...(showsLabelOnHover && {
        '&:hover > [data-value-label], &:focus-within > [data-value-label]': {
          visibility: 'visible',
        },
      }),
    },
    native: {
      pointerEvents: 'none',
      // Its value label is laid out from a row, centred on it. In a column the layout engine (Yoga)
      // keeps an absolute child no wider than the column: the label was as narrow as the thumb's
      // inside, its padding took all of it, and its number had no room. From a row it is as wide as
      // its text.
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      ...(isActive && { borderWidth: theme.space[1], borderColor: alpha(main, 0.2) }),
    },
  }
}

/** A thumb's shadow, a Switch's thumb's: it does not cut off its content, so a phone draws it. */
export const rangeInputThumbShadow: SharedStyleFunction<StyleTheme, object> = ({ theme }) =>
  controlThumbShadowStyle(theme)

/**
 * A thumb's input, the element the keyboard and the screen reader use: over the whole thumb, so the
 * focus box of the screen reader is the thumb's. The web's is a range input no one sees, upright when
 * vertical; a phone's is a view with nothing to see.
 */
export const rangeInputInputStyles: SharedStyleFunction<
  StyleTheme,
  { orientation: RangeInputOrientation }
> = ({ orientation }) => ({
  position: 'absolute',
  top: 0,
  bottom: 0,
  insetInlineStart: 0,
  insetInlineEnd: 0,
  margin: 0,
  padding: 0,
  pointerEvents: 'none',
  web: {
    width: '100%',
    height: '100%',
    opacity: 0,
    ...(orientation === 'vertical' && { writingMode: 'vertical-lr' }),
  },
})

/**
 * A thumb's value label, over it (beside it when vertical), centred on it: the web by its own size, a
 * phone by the thumb's layout (a row that centres it, so the label is as wide as its text). Shown while it is open; the web also shows it under the pointer and with
 * the focus for `valueLabel="auto"` (the thumb's styles).
 */
export const rangeInputValueLabelStyles: SharedStyleFunction<
  StyleTheme,
  RangeInputValueLabelStyleProps
> = ({ theme, color, orientation, isOpen }) => {
  const isVertical = orientation === 'vertical'
  return {
    position: 'absolute',
    pointerEvents: 'none',
    paddingTop: theme.space[0.25],
    paddingBottom: theme.space[0.25],
    paddingLeft: theme.space[1],
    paddingRight: theme.space[1],
    borderRadius: theme.radii.sm,
    backgroundColor: theme.palette[color].main,
    ...(isVertical
      ? { insetInlineStart: '100%', marginInlineStart: theme.space[1] }
      : { bottom: '100%', marginBottom: theme.space[1] }),
    web: {
      whiteSpace: 'nowrap',
      visibility: isOpen ? 'visible' : 'hidden',
      ...(isVertical
        ? { top: '50%', transform: 'translateY(-50%)' }
        : { insetInlineStart: '50%', transform: dir(rangeInputCenteredTranslate) }),
    },
    native: { display: isOpen ? 'flex' : 'none' },
  }
}

/** The text of a value label: its colour and size are its own, as a phone's text inherits none. */
export const rangeInputValueTextStyles: SharedStyleFunction<StyleTheme, { color: Palette }> = ({
  theme,
  color,
}) => ({
  fontSize: theme.fontSizes[0],
  color: theme.palette[color].contrastText,
  web: { lineHeight: 1.4 },
})
