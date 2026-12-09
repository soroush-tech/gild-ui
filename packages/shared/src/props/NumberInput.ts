import type { LayoutProps, SpaceProps } from '@soroush.tech/styled-system'
import type { InputVariantKey, ThemeColor, ThemeSize } from '@gild-ui/core/theme'
import type { ComponentConfig, Theme } from '../theme/themes'

export type NumberInputVariant = 'default' | 'outlined' | 'text' | 'underline'
export type NumberInputSpinButtons = 'stacked' | 'sides' | 'none'

/**
 * NumberInput's own props. Each platform adds its change listeners, the content before and after the
 * number, `className`, `style` and `slotProps`.
 */
export interface NumberInputOwnProps
  extends SpaceProps, Pick<LayoutProps, 'width' | 'minWidth' | 'maxWidth'> {
  /** The number - `null` for none. Controlled with `onChange`. */
  value?: number | null
  /** The number at first, when uncontrolled. */
  defaultValue?: number | null
  /** The least number - what is typed or stepped is clamped to it. */
  min?: number
  /** The greatest number. */
  max?: number
  /** What the arrow keys and the buttons step by. Default: `1`. */
  step?: number
  /** The step with Alt held. Default: `0.1`. */
  smallStep?: number
  /** The step with Shift held. Default: `10`. */
  largeStep?: number
  /** How the number is shown - `Intl.NumberFormat` options. Default: every digit, ungrouped. */
  format?: Intl.NumberFormatOptions
  /** How the number is written and read. Default: the document's. */
  locale?: string
  /** A step lands on the grid of `step`, counted from `min` (or 0). Default: `false`. */
  shouldSnapOnStep?: boolean
  /** The mouse wheel steps the number while the field is focused. Default: `false`. */
  shouldScrubOnWheel?: boolean
  /** Where the step buttons are: stacked at the end, either side of the field, or none. Default: `'stacked'`. */
  spinButtons?: NumberInputSpinButtons
  /** Names the increase button - no built-in text; a theme gives it through `defaultProps`. */
  incrementLabel?: string
  /** Names the decrease button. */
  decrementLabel?: string
  /** The frame: a box, an outline, an underline or none. Default: `theme.defaults.inputVariant`. */
  variant?: NumberInputVariant
  /** Resolves against `theme.sizes`. Default: its `FormControl`'s, else `'md'`. */
  size?: keyof Theme['sizes']
  /** The focus border color - resolves to `theme.palette`. Default: `'primary'`. */
  color?: keyof Theme['palette']
  /** The number's color - resolves against `theme.text`. Default: `'primary'`. */
  textColor?: keyof Theme['text']
  error?: boolean
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
  fullWidth?: boolean
  /** What a form submits the number as. */
  name?: string
  /** On the field, which a `FormLabel` targets. Default: its `FormControl`'s. */
  id?: string
  placeholder?: string
  autoFocus?: boolean
  /** On the field, as every `aria-*` attribute: the `role="spinbutton"` input. */
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  /** On the field, as every `data-*` attribute. `slotProps.root` puts one on the frame. */
  'data-testid'?: string
}

/** The defaults a theme may set for every `NumberInput` - its button labels give it a language. */
export interface NumberInputOwnerState {
  variant?: InputVariantKey
  size?: ThemeSize
  color?: ThemeColor
  spinButtons?: 'stacked' | 'sides' | 'none'
  step?: number
  smallStep?: number
  largeStep?: number
  shouldSnapOnStep?: boolean
  shouldScrubOnWheel?: boolean
  incrementLabel?: string
  decrementLabel?: string
}

/** The slots of NumberInput a theme can style with `styleOverrides`. */
export type NumberInputSlot =
  | 'root'
  | 'input'
  | 'content'
  | 'spinButtons'
  | 'increment'
  | 'decrement'

/** What `theme.components.NumberInput` takes. */
export type NumberInputThemeConfig = ComponentConfig<NumberInputOwnerState, NumberInputSlot>
