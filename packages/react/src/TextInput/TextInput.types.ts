import type {
  ChangeEventHandler,
  ElementType,
  InputHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react'
import type { SpaceProps, LayoutProps } from '@soroush.tech/styled-system'
import type { SlotProps, StyleOverride } from '#overrides'
import type { ComponentConfig, Theme } from '../theme/themes'

export type TextInputColor = keyof Theme['palette']
export type TextInputTextColor = keyof Theme['text']
export type TextInputVariant = 'default' | 'outlined' | 'text' | 'underline'
export type TextInputSize = keyof Theme['sizes']

export interface TextInputClasses {
  root?: string
  input?: string
}

export interface TextInputProps
  extends SpaceProps, Pick<LayoutProps, 'width' | 'minWidth' | 'maxWidth'> {
  /** Corner radius - applies only to `default` and `outlined` variants. Resolves against `theme.radii`. */
  borderRadius?: keyof Theme['radii']
  autoComplete?: string
  autoFocus?: boolean
  /** Class names applied to inner elements. `root` targets the wrapper; `input` targets the native element. */
  classes?: TextInputClasses
  /** Override components for the Root and Input slots. */
  components?: { Input?: ElementType; Root?: ElementType }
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
  /** Custom component for the input element. Takes priority over `components.Input`. Default: `'input'`. */
  inputComponent?: ElementType
  /** Native HTML `size` attribute - visible width in character widths. Has no effect with `multiline` or `resize`. */
  inputSize?: number
  /** Extra props spread onto the native element. Explicit top-level props, `data-*` and `aria-*` too, take priority. */
  inputProps?: Omit<InputHTMLAttributes<HTMLInputElement>, 'style'> &
    Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'style'>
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
  onChange?: ChangeEventHandler<HTMLInputElement | HTMLTextAreaElement>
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
  className?: string
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<TextInputSlot>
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
