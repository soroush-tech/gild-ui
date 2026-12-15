import type { LayoutProps, SpaceProps } from '@soroush.tech/styled-system'
import type { ThemeColor, ThemeSize } from '@gild-ui/core/theme'
import type { ComponentConfig, Theme } from '../theme/themes'

/** A tick on the rail, with a label under it when it has one: a node of each platform. */
export interface RangeInputMark<Label = unknown> {
  value: number
  label?: Label
}

export type RangeInputOrientation = 'horizontal' | 'vertical'
export type RangeInputTrack = 'normal' | false | 'inverted'
export type RangeInputValueLabel = 'auto' | 'on' | 'off'

/**
 * RangeInput's own props. Each platform adds its change listeners, the marks with its labels, what a
 * value label shows, `className`, `style` and `slotProps`.
 */
export interface RangeInputOwnProps
  extends
    SpaceProps,
    Pick<LayoutProps, 'width' | 'height' | 'minWidth' | 'maxWidth' | 'minHeight' | 'maxHeight'> {
  /** The value - a number for one thumb, an array for one per entry. Controlled with `onChange`. */
  value?: number | readonly number[]
  /** The value at first, when uncontrolled. Default: `min`. */
  defaultValue?: number | readonly number[]
  /** Default: `0`. */
  min?: number
  /** Default: `100`. */
  max?: number
  /** The step - `null` limits the value to `marks`. Default: `1`. */
  step?: number | null
  /** The step of PageUp, PageDown and Shift with an arrow. Default: `10`. */
  shiftStep?: number
  orientation?: RangeInputOrientation
  /** The line between the thumbs - `'inverted'` fills the rest, `false` draws none. Default: `'normal'`. */
  track?: RangeInputTrack
  /** The value as it is shown and announced - not what is stored. Default: itself. */
  scale?: (value: number) => number
  /** When a thumb shows its value: always, while hovered or focused, or never. Default: `'off'`. */
  valueLabel?: RangeInputValueLabel
  /** Names each thumb - no built-in text. A range needs one; a single thumb may take `aria-label`. */
  getAriaLabel?: (index: number) => string
  /** The value's text for each thumb, where the number alone isn't clear. */
  getAriaValueText?: (value: number, index: number) => string
  /** A thumb passes its neighbour, taking its place. Without it a thumb stops at its neighbour. Default: `true`. */
  shouldSwapThumbs?: boolean
  /** Resolves against `theme.sizes`. Default: its `FormControl`'s, else `'md'`. */
  size?: keyof Theme['sizes']
  /** The track's and thumbs' color - resolves to `theme.palette`. Default: its `FormControl`'s, else `'primary'`. */
  color?: keyof Theme['palette']
  disabled?: boolean
  /** The track and thumbs take the error color. */
  error?: boolean
  /** What a form submits each thumb's value as. */
  name?: string
  /** On the first thumb's input, which a `FormLabel` targets. Default: its `FormControl`'s. */
  id?: string
  /** On every thumb's input, as every `aria-*` attribute: each is a `role="slider"`. `getAriaLabel` wins for its thumb. */
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  /** On the first thumb's input, as every `data-*` attribute (and `id`): a test finds one slider. */
  'data-testid'?: string
}

/** The defaults a theme may set for every `RangeInput`. */
export interface RangeInputOwnerState {
  size?: ThemeSize
  color?: ThemeColor
  orientation?: 'horizontal' | 'vertical'
  track?: 'normal' | false | 'inverted'
  step?: number | null
  shiftStep?: number
  valueLabel?: 'auto' | 'on' | 'off'
  shouldSwapThumbs?: boolean
}

/** The slots of RangeInput a theme can style with `styleOverrides`. */
export type RangeInputSlot =
  | 'root'
  | 'rail'
  | 'track'
  | 'thumb'
  | 'mark'
  | 'markLabel'
  | 'valueLabel'
  | 'input'

/** What `theme.components.RangeInput` takes. */
export type RangeInputThemeConfig = ComponentConfig<RangeInputOwnerState, RangeInputSlot>
