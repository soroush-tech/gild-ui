import { transition } from '@umber-style/motion'
import { get, system, space, type LayoutProps, type SpaceProps } from '@soroush.tech/styled-system'
import { getSurfaceRadius } from '@gild-ui/core/utils'
import type { LiveValue } from '@umber-style/core'
import type {
  SelectBackgroundToken,
  SelectColor,
  SelectSize,
  SelectTextColor,
  SelectValue,
  SelectVariant,
} from '../props/Select'
import type { StyleTheme, Theme } from '../theme/themes'
import { createShouldForwardProp, props } from './shouldForwardProp'
import { getFocusRing, getInputMinWidth, getInputPaper } from './inputStyles'
import { inputVariantStyles } from './inputVariantStyles'

// --- The trigger ----------------------------------------------------------------

/** What the styles of the trigger read: its resolved props. */
export interface SelectTriggerProps
  extends SpaceProps, Pick<LayoutProps, 'width' | 'minWidth' | 'maxWidth'> {
  variant: SelectVariant
  sizeToken: SelectSize
  color: SelectColor
  textColor?: SelectTextColor
  /** The trigger's surface; none is `control.paper` (or the theme's `defaults.inputBg`). */
  bg?: SelectBackgroundToken
  error: boolean
  disabled: boolean
  fullWidth: boolean
  borderRadius?: keyof Theme['radii']
  open: boolean
}

type TriggerStyleProps = SelectTriggerProps & { theme: StyleTheme }

export const selectTriggerShouldForwardProp = createShouldForwardProp([
  ...props,
  'variant',
  'sizeToken',
  'color',
  'textColor',
  'bg',
  'error',
  'disabled',
  'fullWidth',
  'borderRadius',
  'open',
])

/** The style props of the trigger: its space, and its width. */
export const selectTriggerSystemProps = [
  space,
  system({ width: true, minWidth: true, maxWidth: true }),
]

const baseStyle = ({ theme }: TriggerStyleProps) => ({
  position: 'relative' as const,
  boxSizing: 'border-box' as const,
  display: 'inline-flex',
  alignItems: 'center' as const,
  justifyContent: 'space-between' as const,
  gap: theme.space[1],
  cursor: 'pointer',
  outline: 'none',
  // The value follows the text: from the right in a right-to-left page, with the plugin or not.
  textAlign: 'start' as const,
  ...transition({ property: 'border-color', duration: 150, easing: 'ease' }),
})

const borderRadiusStyle = ({ variant: v, borderRadius, theme }: TriggerStyleProps) => {
  if (v === 'underline' || v === 'text' || !borderRadius) return {}
  return { borderRadius: get(theme, `radii.${borderRadius}`) }
}

const colorBorder = ({ color, error, theme }: TriggerStyleProps) => ({
  borderColor: error ? get(theme, 'palette.error.main') : get(theme, `palette.${color}.light`),
})

// The trigger is itself focusable, so drive the active border from its own focus/open state.
const activeBorder = ({ color, error, open, theme }: TriggerStyleProps) => {
  const activeColor = error ? get(theme, 'palette.error.main') : get(theme, `palette.${color}.main`)
  return {
    ...(open ? { borderColor: activeColor } : {}),
    '&:focus': { borderColor: activeColor },
    '&:focus-visible': getFocusRing(theme, color, error),
  }
}

// The trigger text defaults to the accent color's `main`; an explicit `textColor` wins.
// The `text` variant is chromeless, so its box stays transparent.
const backgroundStyle = ({ color, textColor, bg, variant: v, theme }: TriggerStyleProps) => ({
  backgroundColor: v === 'text' ? 'transparent' : getInputPaper(theme, bg),
  color: textColor ? get(theme, `text.${textColor}`) : get(theme, `palette.${color}.main`),
  fontFamily: get(theme, 'fonts.body'),
  fontSize: get(theme, 'fontSizes.1'),
  lineHeight: get(theme, 'lineHeights.base'),
})

const sizeVariants = ({ theme, sizeToken }: TriggerStyleProps) => {
  const s = theme.sizes[sizeToken]
  return {
    paddingTop: theme.space[s.paddingTop],
    paddingBottom: theme.space[s.paddingBottom],
    // A size's left and right are its start and end, which a right-to-left page turns round.
    paddingInlineStart: theme.space[s.paddingLeft],
    paddingInlineEnd: theme.space[s.paddingRight],
    fontSize: theme.fontSizes[s.fontSize],
  }
}

const layoutStyles = ({ theme, fullWidth, disabled }: TriggerStyleProps) => ({
  minWidth: getInputMinWidth(theme),
  // Without `fullWidth`, align to the start so a flex/grid parent (e.g. a `Flex` column,
  // which stretches by default) doesn't stretch the trigger to full width.
  ...(fullWidth
    ? ({ display: 'flex', width: '100%' } as const)
    : ({ alignSelf: 'flex-start' } as const)),
  ...(disabled ? ({ opacity: 0.5, cursor: 'not-allowed' } as const) : {}),
})

/** The trigger, in order: its base, the variant's border, its radius, colors, focus, surface, size and layout. */
export const selectTriggerStyles = [
  baseStyle,
  inputVariantStyles,
  borderRadiusStyle,
  colorBorder,
  activeBorder,
  backgroundStyle,
  sizeVariants,
  layoutStyles,
] as const

// --- The value ------------------------------------------------------------------

export const selectValueAreaShouldForwardProp = (prop: string) => prop !== 'autoWidth'

// The value area reserves the widest option's width via a hidden ghost stack, so the
// trigger doesn't resize - and shift the layout - as the selection changes. `autoWidth`
// opts into sizing to the current content instead.
/** The value area: the ghost stack and the visible value in one grid cell, or the value alone with `autoWidth`. */
export const selectValueAreaStyles = ({ autoWidth }: { autoWidth: boolean }) => ({
  flex: 1,
  minWidth: 0,
  display: autoWidth ? 'block' : 'inline-grid',
  // Overlap the ghost stack and the visible value in a single grid cell.
  '& > *': { gridArea: '1 / 1' },
})

/** The ghost stack: every label, hidden and of no height, so the widest sets the width. */
export const selectValueGhostStyles = {
  height: 0,
  overflow: 'hidden',
  visibility: 'hidden',
  display: 'flex',
  flexDirection: 'column',
  '& > span': { whiteSpace: 'nowrap' },
} as const

// The placeholder inherits the trigger's `textColor` (not dimmed), so an empty field
// reads in the same color as a selected value, matching NativeSelect.
/** The visible value: one line, cut with an ellipsis. */
export const selectValueStyles = {
  minWidth: 0,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
} as const

/** What the trigger shows while nothing is chosen and there is no placeholder: a zero-width space, which keeps its line. */
export const SELECT_EMPTY_TEXT = '\u200B'

// --- The list -------------------------------------------------------------------

/** What the styles of the popover read: the field's surface, radius and width. */
export interface SelectPopoverStyleProps {
  theme: StyleTheme
  bg?: SelectBackgroundToken
  surfaceRadius?: keyof Theme['radii']
  /** The trigger's width: a live value on the web, so a new width is no new class; a number on a phone. */
  minWidth: LiveValue | number
}

export const selectPopoverShouldForwardProp = (prop: string) =>
  prop !== 'bg' && prop !== 'surfaceRadius' && prop !== 'minWidth'

/** The popover's surface takes the trigger's width as its least, and the field's own look. */
export const selectPopoverStyles = ({
  theme,
  bg,
  surfaceRadius,
  minWidth,
}: SelectPopoverStyleProps) => ({
  padding: 0,
  backgroundColor: getInputPaper(theme, bg),
  borderRadius: getSurfaceRadius(theme, surfaceRadius),
  minWidth,
})

/** The listbox: a plain list, scrolled past 16rem. */
export const selectListboxStyles = ({ theme }: { theme: StyleTheme }) => ({
  margin: 0,
  padding: `${theme.space[1]} 0`,
  width: '100%',
  maxHeight: '16rem',
  overflowY: 'auto' as const,
  listStyle: 'none',
})

/** Where the list opens: its top left corner under the trigger's bottom left. */
export const selectAnchorOrigin = { vertical: 'bottom', horizontal: 'left' } as const
export const selectTransformOrigin = { vertical: 'top', horizontal: 'left' } as const

// --- The choice -----------------------------------------------------------------

/** One option of a `Select`, as its `MenuItem` (or row) says it: its value, its label and whether it is off. */
export interface SelectOption<Label> {
  value: string | number
  label: Label
  disabled: boolean
}

/** The value an uncontrolled select starts at: its default, or the empty value of its mode. */
export const selectInitialValue = (
  defaultValue: SelectValue | undefined,
  multiple: boolean
): SelectValue => defaultValue ?? (multiple ? [] : '')

/**
 * The value in the shape `multiple` asks for - it can be toggled after mount, or the value given may
 * not match - so the selection logic always sees the right type.
 */
export const resolveSelectValue = (raw: SelectValue, multiple: boolean): SelectValue => {
  if (multiple) return Array.isArray(raw) ? raw : []
  return Array.isArray(raw) ? '' : raw
}

/** True when `optionValue` is the current single value, or is contained in the multiple-mode array. */
export function isSelectOptionSelected(value: SelectValue, optionValue: string | number): boolean {
  return Array.isArray(value) ? value.includes(optionValue) : value === optionValue
}

/**
 * The value that results from choosing `optionValue`.
 * - Multiple mode: toggles `optionValue` in/out of the array, preserving order.
 * - Single mode: replaces the value outright.
 */
export function nextSelectValue(value: SelectValue, optionValue: string | number): SelectValue {
  if (!Array.isArray(value)) {
    return optionValue
  }
  return value.includes(optionValue)
    ? value.filter((item) => item !== optionValue)
    : [...value, optionValue]
}

/**
 * Walks `options` from `from` by `step` (+1 / -1), skipping disabled rows, and
 * returns the first enabled index reached. Stops at the edges (no wrap-around);
 * returns `from` when no enabled option lies in that direction.
 */
export function getNextEnabledSelectIndex(
  options: readonly SelectOption<unknown>[],
  from: number,
  step: 1 | -1
): number {
  for (let next = from + step; next >= 0 && next < options.length; next += step) {
    if (!options[next].disabled) {
      return next
    }
  }
  return from
}

/** First (`'first'`) or last (`'last'`) enabled index, or `-1` when every option is disabled. */
export function getEdgeEnabledSelectIndex(
  options: readonly SelectOption<unknown>[],
  edge: 'first' | 'last'
): number {
  if (edge === 'first') {
    return options.findIndex((option) => !option.disabled)
  }
  for (let index = options.length - 1; index >= 0; index -= 1) {
    if (!options[index].disabled) {
      return index
    }
  }
  return -1
}

/** The row highlighted as the list opens: the chosen one of a single select, else the first enabled. */
export function getSelectInitialHighlight(
  options: readonly SelectOption<unknown>[],
  value: SelectValue
): number {
  if (!Array.isArray(value)) {
    const current = options.findIndex((option) => option.value === value && !option.disabled)
    if (current !== -1) {
      return current
    }
  }
  return getEdgeEnabledSelectIndex(options, 'first')
}

/**
 * The label(s) to show in the trigger for the current `value`, or `null` when nothing
 * is selected (the caller then falls back to the placeholder). Multiple-mode selections
 * are listed in option order, `, ` between them.
 */
export function getSelectDisplayLabel<Label>(
  options: readonly SelectOption<Label>[],
  value: SelectValue
): Label | Array<Label | string> | null {
  if (Array.isArray(value)) {
    const selected = options.filter((option) => value.includes(option.value))
    if (selected.length === 0) {
      return null
    }
    return selected.flatMap((option, index) => (index > 0 ? [', ', option.label] : [option.label]))
  }

  const match = options.find((option) => option.value === value)
  return match ? match.label : null
}

/** What the hidden input of a named select sends: the value, a list joined with commas. */
export const selectFormValue = (value: SelectValue) =>
  Array.isArray(value) ? value.join(',') : String(value)

/** The id of the option at `index` of the listbox `listboxId`. */
export const selectOptionId = (listboxId: string, index: number) => `${listboxId}-option-${index}`

/** The trigger's `aria-activedescendant`: the highlighted option while the list is open. */
export const selectActiveDescendant = (listboxId: string, open: boolean, highlighted: number) =>
  open && highlighted >= 0 ? selectOptionId(listboxId, highlighted) : undefined

/** What a key does to a select's trigger: open it, move the highlight, choose, or close. */
export type SelectKeyAction = 'open' | 'next' | 'previous' | 'first' | 'last' | 'choose' | 'close'

/**
 * The action of a key on the trigger, or `undefined` for a key the select leaves alone (its default is
 * kept). The arrows open a closed list and move the highlight of an open one; Home and End go to its
 * ends while it is open; Enter and Space open it, or choose the highlighted row; Escape closes it.
 */
export function getSelectKeyAction(key: string, isOpen: boolean): SelectKeyAction | undefined {
  switch (key) {
    case 'ArrowDown':
      return isOpen ? 'next' : 'open'
    case 'ArrowUp':
      return isOpen ? 'previous' : 'open'
    case 'Home':
      return isOpen ? 'first' : undefined
    case 'End':
      return isOpen ? 'last' : undefined
    case 'Enter':
    case ' ':
      return isOpen ? 'choose' : 'open'
    case 'Escape':
      return isOpen ? 'close' : undefined
    default:
      return undefined
  }
}

/** The highlight after a moving action (`next`, `previous`, `first`, `last`) from `from`. */
export function moveSelectHighlight(
  options: readonly SelectOption<unknown>[],
  from: number,
  action: 'next' | 'previous' | 'first' | 'last'
): number {
  if (action === 'next') return getNextEnabledSelectIndex(options, from, 1)
  if (action === 'previous') return getNextEnabledSelectIndex(options, from, -1)
  return getEdgeEnabledSelectIndex(options, action)
}

// --- The native path ------------------------------------------------------------

/** The options of the native path: each label as text, as a `<select>` shows it. */
export const selectNativeOptions = (options: readonly SelectOption<unknown>[]) =>
  options.map((option) => ({ value: option.value, label: String(option.label) }))

/** A value the native path takes: one value, never a list (it is single-select). */
export const selectNativeValue = (value: SelectValue | undefined) =>
  Array.isArray(value) ? undefined : value
