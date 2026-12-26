import { transition } from '@umber-style/motion'
import { alpha } from '@umber-style/core'
import type { LayoutProps, SpaceProps } from '@soroush.tech/styled-system'
import { createShouldForwardProp, props } from './shouldForwardProp'
import { get, system, space } from '@soroush.tech/styled-system'
import { themeDefault } from '@gild-ui/core/theme'
import { addExact, clamp, getDecimalPrecision, snapToStep } from '@gild-ui/core/utils'
import type { IconName } from '../props/Icon'
import type { NumberInputVariant } from '../props/NumberInput'
import type { StyleTheme, Theme } from '../theme/themes'
import { getFocusRing, getInputMinWidth } from './inputStyles'
import { inputVariantStyles } from './inputVariantStyles'

// --- Frame --------------------------------------------------------------------

/** What the styles of the frame read: its resolved props. */
export interface NumberInputRootStyleProps
  extends SpaceProps, Pick<LayoutProps, 'width' | 'minWidth' | 'maxWidth'> {
  color: keyof Theme['palette']
  textColor?: keyof Theme['text']
  variant: NumberInputVariant
  isError: boolean
  isDisabled: boolean
  isFullWidth: boolean
  isInField: boolean
}

export const numberInputShouldForwardProp = createShouldForwardProp([
  ...props,
  'color',
  'textColor',
  'variant',
  'isError',
  'isDisabled',
  'isFullWidth',
  'isInField',
])

/** The style props of the frame: its space, and its width. */
export const numberInputSystemProps = [
  space,
  system({ width: true, minWidth: true, maxWidth: true }),
]

// Plain functions, not system(): a transformer returning nested CSS breaks stylis on the server.
const frameStyle = ({
  theme,
  color,
  textColor,
  isError,
  isDisabled,
  isFullWidth,
  isInField,
}: NumberInputRootStyleProps & { theme: StyleTheme }) => {
  const main = get(theme, `palette.${color}.main`)
  const border = isError ? get(theme, 'palette.error.main') : get(theme, `palette.${color}.light`)
  const focusBorder = isError ? get(theme, 'palette.error.main') : main
  return {
    // In a field it is a block under its label, as wide as it is; out of one it sits in a line.
    display: isFullWidth || isInField ? 'flex' : 'inline-flex',
    ...(isFullWidth && { width: '100%' }),
    ...(isInField && !isFullWidth && { width: 'fit-content' }),
    minWidth: getInputMinWidth(theme),
    alignItems: 'stretch',
    ...transition({ property: 'border-color', duration: 150, easing: 'ease' }),
    backgroundColor: get(theme, `background.${themeDefault(theme, 'inputBg', 'terminal')}`),
    color: textColor ? get(theme, `text.${textColor}`) : get(theme, `palette.${color}.main`),
    fontFamily: get(theme, 'fonts.body'),
    lineHeight: get(theme, 'lineHeights.base'),
    borderColor: border,
    '&:focus-within': { borderColor: focusBorder },
    // Keyboard-only ring on the frame - the input keeps `outline: none`.
    '&:has(:focus-visible)': getFocusRing(theme, color, isError),
    ...(isDisabled && { opacity: 0.5, cursor: 'not-allowed', pointerEvents: 'none' as const }),
  }
}

/** The frame: the variant's border, then its colors and its layout. */
export const numberInputRootStyles = [inputVariantStyles, frameStyle] as const

// --- Field --------------------------------------------------------------------

/** What the styles of the field read. */
export interface NumberInputInputStyleProps {
  sizeToken: keyof Theme['sizes']
  isCentered: boolean
}

export const numberInputInputShouldForwardProp = createShouldForwardProp([
  'sizeToken',
  'isCentered',
])

export const numberInputInputStyles = ({
  theme,
  sizeToken,
  isCentered,
}: NumberInputInputStyleProps & { theme: StyleTheme }) => {
  const s = theme.sizes[sizeToken]
  return {
    // No width of its own: the field is as wide as its least width, and the input fills it.
    flex: '1 1 0',
    minWidth: 0,
    width: 0,
    border: 'none',
    outline: 'none',
    background: 'transparent',
    color: 'inherit',
    fontFamily: 'inherit',
    lineHeight: 'inherit',
    textAlign: isCentered ? 'center' : 'start',
    paddingTop: theme.space[s.paddingTop],
    paddingBottom: theme.space[s.paddingBottom],
    paddingLeft: theme.space[s.paddingLeft],
    paddingRight: theme.space[s.paddingRight],
    fontSize: theme.fontSizes[s.fontSize],
    '&::placeholder': { color: 'inherit', opacity: 0.5 },
    '&:disabled': { cursor: 'not-allowed' },
  }
}

// --- Content in the frame -----------------------------------------------------

/** What the styles of the content before or after the number read. */
export interface NumberInputContentStyleProps {
  edge: 'start' | 'end'
  sizeToken: keyof Theme['sizes']
}

export const numberInputContentShouldForwardProp = createShouldForwardProp(['edge', 'sizeToken'])

// An icon before the number, a unit or a button after it: as high as the field, the room at the
// frame's edge that the input has on its own side.
export const numberInputContentStyles = ({
  theme,
  edge,
  sizeToken,
}: NumberInputContentStyleProps & { theme: StyleTheme }) => {
  const s = theme.sizes[sizeToken]
  return {
    display: 'inline-flex',
    alignItems: 'center',
    flexShrink: 0,
    gap: theme.space[0.5],
    color: 'inherit',
    ...(edge === 'start'
      ? { paddingInlineStart: theme.space[s.paddingLeft] }
      : { paddingInlineEnd: theme.space[s.paddingRight] }),
  }
}

// --- Step buttons -------------------------------------------------------------

/** The column of the stacked step buttons, divided from the field by a line. */
export const numberInputSpinButtonsStyles = ({ theme }: { theme: StyleTheme }) => ({
  display: 'flex',
  flexDirection: 'column',
  borderInlineStart: `${theme.borderWidths.thin} solid`,
  borderColor: 'inherit',
})

/** What the styles of a step button read. */
export interface NumberInputSpinStyleProps {
  color: keyof Theme['palette']
  isSide: boolean
}

export const numberInputSpinShouldForwardProp = createShouldForwardProp(['color', 'isSide'])

const spinStyle = ({ theme, color, isSide }: NumberInputSpinStyleProps & { theme: StyleTheme }) => {
  const main = get(theme, `palette.${color}.main`)
  return {
    appearance: 'none' as const,
    display: 'grid',
    placeItems: 'center',
    // A basis of 0px, not 0%: a percentage of the column's unset height is its content again.
    flex: isSide ? '0 0 auto' : '1 1 0px',
    // Stacked, the two share the field's height with none of their own: a glyph taller than its
    // half overflows it, so the field is as high as its input.
    ...(!isSide && { minHeight: 0 }),
    minWidth: isSide ? theme.space[5] : theme.icon.lg,
    padding: 0,
    border: 'none',
    background: 'transparent',
    color: 'inherit',
    cursor: 'pointer',
    '&:hover:not(:disabled)': { backgroundColor: alpha(main, 0.12) },
    '&:disabled': { opacity: 0.4, cursor: 'default' },
  }
}

// A side button is divided from the field by a line on its inner edge.
const sideDivider =
  (edge: 'borderInlineStart' | 'borderInlineEnd') =>
  ({ theme, isSide }: NumberInputSpinStyleProps & { theme: StyleTheme }) =>
    isSide ? { [edge]: `${theme.borderWidths.thin} solid`, borderColor: 'inherit' } : {}

/** The increase button: a side one is divided from the field on its start edge. */
export const numberInputIncrementStyles = [spinStyle, sideDivider('borderInlineStart')] as const
/** The decrease button: a side one is divided from the field on its end edge. */
export const numberInputDecrementStyles = [spinStyle, sideDivider('borderInlineEnd')] as const

/** The glyph of a step button: a plus and a minus beside the field, an up and a down chevron stacked at its end. */
export const getNumberInputSpinIcon = (direction: 1 | -1, isSide: boolean): IconName => {
  if (isSide) return direction === 1 ? 'add' : 'remove'
  return direction === 1 ? 'expand_less' : 'expand_more'
}

// --- The number: written, read, clamped and stepped ----------------------------

/** What a number is shown as unless told otherwise: all its digits, ungrouped, so typing round-trips. */
export const DEFAULT_NUMBER_FORMAT: Intl.NumberFormatOptions = {
  useGrouping: false,
  maximumFractionDigits: 20,
}

export interface NumberSyntax {
  /** The character a locale puts between the whole and the fraction. */
  decimal: string
  /** Its digits, 0 to 9 - which are not always 0 to 9. */
  digits: string[]
  /** Whether the format reads as a percent: `50%` is `0.5`. */
  isPercent: boolean
}

/** The syntax a locale and format write a number in. */
export function getNumberSyntax(locale?: string, format?: Intl.NumberFormatOptions): NumberSyntax {
  // The marks are the locale's, whatever the format - so a format with no fraction can't break the probe.
  const probe = new Intl.NumberFormat(locale, {
    useGrouping: false,
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })
  const digitFormat = new Intl.NumberFormat(locale, { useGrouping: false })
  // The mark is what stands between the two ones of `1.1`. Read from plain `format`, not
  // `formatToParts`, which Hermes on iOS does not have.
  const one = digitFormat.format(1)
  const probed = probe.format(1.1)
  return {
    decimal: probed.slice(one.length, probed.length - one.length),
    digits: Array.from({ length: 10 }, (_, digit) => digitFormat.format(digit)),
    isPercent: format?.style === 'percent',
  }
}

/** The number as its locale and format write it. */
export function formatNumber(value: number, locale?: string, format?: Intl.NumberFormatOptions) {
  return new Intl.NumberFormat(locale, { ...DEFAULT_NUMBER_FORMAT, ...format }).format(value)
}

// A minus the way a locale or a keyboard writes it: the true minus sign, a figure dash, an en and an em dash.
const MINUS = new RegExp(
  `[${[0x2212, 0x2012, 0x2013, 0x2014].map((code) => String.fromCodePoint(code)).join('')}]`,
  'g'
)

/**
 * The number a text stands for - `null` when it stands for none: its locale's digits and decimal
 * mark, a leading minus, a percent's `%` (so `50%` is `0.5`). Group marks, spaces and symbols
 * round it are ignored.
 */
export function parseNumber(text: string, syntax: NumberSyntax): number | null {
  let normalized = text.replace(MINUS, '-')
  syntax.digits.forEach((digit, index) => {
    normalized = normalized.split(digit).join(String(index))
  })
  const isNegative = normalized.includes('-')
  const [whole = '', ...fraction] = normalized.split(syntax.decimal)
  const digits = (text: string) => text.replaceAll(/\D/g, '')
  const wholeDigits = digits(whole)
  const fractionDigits = fraction.map(digits).join('')
  if (wholeDigits === '' && fractionDigits === '') return null
  const parsed = Number(`${wholeDigits || '0'}.${fractionDigits || '0'}`)
  const signed = isNegative ? -parsed : parsed
  return syntax.isPercent ? Number((signed / 100).toFixed(getDecimalPrecision(parsed) + 2)) : signed
}

/** A number clamped to the bounds a field has - none, one or both. */
export const clampNumber = (value: number, min?: number, max?: number) =>
  clamp(value, min ?? Number.NEGATIVE_INFINITY, max ?? Number.POSITIVE_INFINITY)

/**
 * What a draft stands for: the number when there is no draft, none when it is empty, its number
 * clamped, or - when it isn't one - the number it replaces.
 */
export function settleNumber(
  draft: string | null,
  value: number | null,
  syntax: NumberSyntax,
  min?: number,
  max?: number
): number | null {
  if (draft === null) return value
  if (draft.trim() === '') return null
  const parsed = parseNumber(draft, syntax)
  return parsed === null ? value : clampNumber(parsed, min, max)
}

export interface StepNumberParams {
  /** The number stepped from - none steps from 0. */
  base: number | null
  direction: 1 | -1
  /** How far a step goes. */
  size: number
  /** The grid a snapped step lands on. */
  step: number
  min?: number
  max?: number
  shouldSnapOnStep: boolean
}

/** A step: the number moved by `size`, on the grid of `step` when it snaps, within the bounds. */
export function stepNumber({
  base,
  direction,
  size,
  step,
  min,
  max,
  shouldSnapOnStep,
}: StepNumberParams): number {
  let next = addExact(base ?? 0, direction * size)
  if (shouldSnapOnStep) next = snapToStep(next, step, min ?? 0)
  return clampNumber(next, min, max)
}

/** What a key does to a number field: a step, a jump to a bound, the number settled, or nothing. */
export type NumberKeyAction =
  | { type: 'step'; direction: 1 | -1; size: number }
  | { type: 'edge'; value: number }
  | { type: 'commit' }
  | null

/** The action of a key, from the steps and bounds of the field: Shift a large step, Alt a small one. */
export function getNumberKeyAction(
  { key, altKey, shiftKey }: { key: string; altKey: boolean; shiftKey: boolean },
  {
    step,
    smallStep,
    largeStep,
    min,
    max,
  }: {
    step: number
    smallStep: number
    largeStep: number
    min?: number
    max?: number
  }
): NumberKeyAction {
  if (key === 'Enter') return { type: 'commit' }
  if (key === 'ArrowUp' || key === 'ArrowDown') {
    let size = step
    if (altKey) size = smallStep
    if (shiftKey) size = largeStep
    return { type: 'step', direction: key === 'ArrowUp' ? 1 : -1, size }
  }
  const edge = key === 'Home' ? min : max
  if ((key === 'Home' || key === 'End') && edge !== undefined) return { type: 'edge', value: edge }
  return null
}

/** Whether a field can step up, and down: not frozen, and not at its bound. */
export const getNumberStepState = (
  value: number | null,
  isFrozen: boolean,
  min?: number,
  max?: number
) => ({
  canIncrement: !isFrozen && (max === undefined || (value ?? Number.NEGATIVE_INFINITY) < max),
  canDecrement: !isFrozen && (min === undefined || (value ?? Number.POSITIVE_INFINITY) > min),
})

/** The touch keyboard: whole numbers from 0 up need no decimal point or minus. */
export const getNumberInputMode = (min: number | undefined, step: number) =>
  (min ?? -1) >= 0 && Number.isInteger(step) ? 'numeric' : 'decimal'
