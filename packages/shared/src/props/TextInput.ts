import type { SpaceProps, LayoutProps } from '@soroush.tech/styled-system'
import type { ComponentConfig, Theme } from '../theme/themes'

export type TextInputColor = keyof Theme['palette']
export type TextInputTextColor = keyof Theme['text']
export type TextInputVariant = 'default' | 'outlined' | 'text' | 'underline'
export type TextInputSize = keyof Theme['sizes']

export interface TextInputClasses {
  root?: string
  input?: string
}

/**
 * TextInput's own props. Each platform adds the components it renders, the attributes of the native
 * element, its change listener, `className`, `style` and `slotProps`.
 */
export interface TextInputOwnProps
  extends SpaceProps, Pick<LayoutProps, 'width' | 'minWidth' | 'maxWidth'> {
  /** Corner radius - applies only to `default` and `outlined` variants. Resolves against `theme.radii`. */
  borderRadius?: keyof Theme['radii']
  autoComplete?: string
  autoFocus?: boolean
  /** Class names applied to inner elements. `root` targets the wrapper; `input` targets the native element. */
  classes?: TextInputClasses
  /** Focus/active border color - resolves to `theme.palette[color].main`. Default: 'primary', overridable via `theme.defaults.color`. */
  color?: TextInputColor
  /** Text color of the typed value - resolves against `theme.text`. Default: the accent `color`'s `main`. */
  textColor?: TextInputTextColor
  /** Disables the input. */
  disabled?: boolean
  /** Marks the field as invalid - applies error border color. */
  error?: boolean
  /** Stretches the root to fill its container. */
  fullWidth?: boolean
  id?: string
  /** Native HTML `size` attribute - visible width in character widths. Has no effect with `multiline` or `resize`. */
  inputSize?: number
  /** Maximum rows before the auto-grow textarea starts scrolling. Only applies when `resize` is set. */
  maxRows?: number | string
  /** Minimum rows for the auto-grow textarea. Only applies when `resize` is set. */
  minRows?: number | string
  /**
   * Renders a `<textarea>` that grows with its content.
   * Combine with `rows` to fix the height instead of auto-growing.
   */
  multiline?: boolean
  name?: string
  placeholder?: string
  readOnly?: boolean
  required?: boolean
  /** Auto-grows the textarea as content increases. Requires `multiline`. */
  resize?: boolean
  /** Controls padding and font size. Default: 'md', overridable via `theme.defaults.size`. */
  size?: TextInputSize
  /**
   * Fixes the textarea height to this many rows. Also enables `multiline`
   * when value is greater than 1. Disables resize.
   */
  rows?: number | string
  /** HTML input type. Ignored when multiline. Default: `'text'`. */
  type?: string
  /**
   * Visual style of the input.
   * - `outlined` / `default` - full border box (default)
   * - `underline` - border on bottom only
   * - `text` - no border, transparent background
   */
  variant?: TextInputVariant
  value?: string | number | readonly string[]
  /** On the native element, as every `aria-*` attribute: the element the user types in. */
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  /** On the native element, as every `data-*` attribute. `slotProps.root` puts one on the frame. */
  'data-testid'?: string
}

/** The resolved props TextInput's styled elements receive - what `ownerState` exposes. */
export type TextInputOwnerState = Record<string, unknown>

/** The slots of TextInput a theme can style with `styleOverrides`. */
export type TextInputSlot = 'root' | 'input'

/** What `theme.components.TextInput` takes. */
export type TextInputThemeConfig = ComponentConfig<TextInputOwnerState, TextInputSlot>
