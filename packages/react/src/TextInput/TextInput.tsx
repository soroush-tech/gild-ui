'use client'

import { type ComponentProps, type ElementType, type InputHTMLAttributes } from 'react'
import { TextAreaAutoResize } from './TextAreaAutoResize'
import { useFormControl } from '../FormControl'
import type { SpaceProps, LayoutProps } from '@soroush.tech/styled-system'
import { styled } from '../style/styled'
import { type StyleTheme, type Theme } from '../theme/themes'
import { createShouldForwardProp, props } from '@soroush.tech/styled-system/should-forward-prop'
import { system, get, space } from '@soroush.tech/styled-system'
import { useTheme } from '../styleEngine'
import { inputVariantStyles } from '../utils/inputVariantStyles'
import { themeDefault } from '@gild-ui/core/theme'
import { getFocusRing, getInputMinWidth } from '../utils/inputStyles'
import { mergeOverrides } from '#overrides'
import { splitAttributes } from '../utils/splitAttributes'
import type {
  TextInputColor,
  TextInputProps,
  TextInputSize,
  TextInputTextColor,
  TextInputVariant,
} from './TextInput.types'

// ─── Root ─────────────────────────────────────────────────────────────────────

interface TextInputRootProps
  extends SpaceProps, Pick<LayoutProps, 'width' | 'minWidth' | 'maxWidth'> {
  color?: TextInputColor
  textColor?: TextInputTextColor
  variant?: TextInputVariant
  error?: boolean
  disabled?: boolean
  fullWidth?: boolean
  borderRadius?: keyof Theme['radii']
}

const shouldForwardProp = createShouldForwardProp([
  ...props,
  'as',
  'color',
  'textColor',
  'variant',
  'error',
  'disabled',
  'fullWidth',
])

// ─── Styling functions ────────────────────────────────────────────────────────

const baseStyle = {
  display: 'inline-flex',
  alignItems: 'center' as const,
  transition: 'border-color 0.15s ease',
}

// Plain function - get() for safe dot-notation traversal.
// system() raw function skipped here: createParser iterates props with for...in which
// doesn't see 'variant' reliably in this styled context. Destructuring is reliable.
// Without a `textColor` the value is set in the accent `color`, as a Select's is.
const backgroundStyle = ({
  theme,
  textColor,
  color = themeDefault(theme, 'color', 'primary'),
}: TextInputRootProps & { theme: StyleTheme }) => {
  return {
    backgroundColor: get(theme, `background.${themeDefault(theme, 'inputBg', 'terminal')}`),
    color: textColor ? get(theme, `text.${textColor}`) : get(theme, `palette.${color}.main`),
    fontFamily: get(theme, 'fonts.body'),
    fontSize: get(theme, 'fontSizes.1'),
    lineHeight: get(theme, 'lineHeights.base'),
  }
}

// Plain functions avoid the SSR crash: system() transformers returning nested CSS objects
// (e.g. '&:focus-within') cause stylis to throw in the server renderer.
const colorBorder = ({
  theme,
  color = themeDefault(theme, 'color', 'primary'),
  error,
}: TextInputRootProps & { theme: StyleTheme }) => {
  return {
    borderColor: error ? get(theme, 'palette.error.main') : get(theme, `palette.${color}.light`),
  }
}

// Keyboard-only focus ring on the wrapper (the inner input keeps `outline: none`).
// Covers every variant, including the borderless `default` / `text` that the
// `:focus-within` border-color change alone can't show.
const focusVisibleRing = ({
  theme,
  color = themeDefault(theme, 'color', 'primary'),
  error,
}: TextInputRootProps & { theme: StyleTheme }) => ({
  '&:has(:focus-visible)': getFocusRing(theme, color, error),
})

const focusWithinColor = ({
  theme,
  color = themeDefault(theme, 'color', 'primary'),
  error,
}: TextInputRootProps & { theme: StyleTheme }) => ({
  '&:focus-within': {
    borderColor: error ? get(theme, 'palette.error.main') : get(theme, `palette.${color}.main`),
  },
})

const borderRadiusStyle = ({
  variant: v = 'default',
  borderRadius,
  theme,
}: TextInputRootProps & { theme?: StyleTheme }) => {
  if (v === 'underline' || v === 'text' || !borderRadius) return {}
  return { borderRadius: get(theme, `radii.${borderRadius}`) }
}

const layoutStyles = ({
  theme,
  fullWidth,
  disabled,
}: TextInputRootProps & { theme: StyleTheme }) => ({
  minWidth: getInputMinWidth(theme),
  ...(fullWidth ? ({ display: 'flex', width: '100%' } as const) : {}),
  ...(disabled ? ({ opacity: 0.5, cursor: 'not-allowed', pointerEvents: 'none' } as const) : {}),
})

// ─── Native elements ──────────────────────────────────────────────────────────

// Separate styled components for input vs textarea avoid `as`-prop ambiguity;
// `as` is reserved for components.Root (see shouldForwardProp list above).

const nativeBaseStyles = {
  flex: 1,
  minWidth: 0,
  width: '100%',
  border: 'none',
  outline: 'none',
  background: 'transparent',
  color: 'inherit',
  fontFamily: 'inherit',
  lineHeight: 'inherit',
  '&::placeholder': {
    color: 'inherit',
    opacity: 0.5,
  },
  '&:disabled': {
    cursor: 'not-allowed',
  },
}

const textAreaBaseStyles = {
  resize: 'none' as const,
  overflow: 'auto' as const,
}

// Native <input size> (character width) conflicts with our visual size token -
// `size` drives styles via sizeVariant; `inputSize` forwards as the native attribute.
interface InputBaseProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  size?: TextInputSize
  inputSize?: number
  inputComponent?: ElementType
}

function InputBase({ inputSize, inputComponent, ...props }: Readonly<InputBaseProps>) {
  const Component = inputComponent ?? 'input'
  return <Component {...({ ...props, size: inputSize } as ComponentProps<typeof Component>)} />
}

const widthStyles = system({ width: true, minWidth: true, maxWidth: true })

type StyledInputProps = { size: TextInputSize }

const sizeVariants = ({ theme, size }: StyledInputProps & { theme: StyleTheme }) => {
  const s = theme.sizes[size]
  return {
    paddingTop: theme.space[s.paddingTop],
    paddingBottom: theme.space[s.paddingBottom],
    paddingLeft: theme.space[s.paddingLeft],
    paddingRight: theme.space[s.paddingRight],
    fontSize: theme.fontSizes[s.fontSize],
  }
}

const TextInputRoot = styled('div', {
  name: 'TextInput',
  label: 'TextInput',
  shouldForwardProp,
  systemProps: [space, widthStyles],
})<TextInputRootProps>(
  baseStyle,
  inputVariantStyles,
  borderRadiusStyle,
  colorBorder,
  focusWithinColor,
  focusVisibleRing,
  backgroundStyle,
  layoutStyles
)

const StyledInput = styled(InputBase, {
  name: 'TextInput',
  slot: 'input',
  label: 'TextInputInput',
})<StyledInputProps>(nativeBaseStyles, sizeVariants)

const shouldForwardInputProps = (prop: string) => prop !== 'size'

// Fixed-rows only - scrolls when content overflows.
const StyledTextarea = styled('textarea', {
  name: 'TextInput',
  slot: 'input',
  label: 'TextInputTextarea',
  shouldForwardProp: shouldForwardInputProps,
})<StyledInputProps>(nativeBaseStyles, textAreaBaseStyles, sizeVariants)

// Auto-grow - TextAreaAutoResize owns the resize behavior; style applied here.
const StyledAutoResizeTextarea = styled(TextAreaAutoResize, {
  name: 'TextInput',
  slot: 'input',
  label: 'TextInputTextarea',
  shouldForwardProp: shouldForwardInputProps,
})<StyledInputProps>(nativeBaseStyles, textAreaBaseStyles, sizeVariants)

// ─── Public component ─────────────────────────────────────────────────────────

export function TextInput({
  autoComplete,
  autoFocus,
  borderRadius,
  classes,
  components,
  color: colorProp,
  textColor: textColorProp,
  disabled: disabledProp,
  error: errorProp,
  fullWidth: fullWidthProp,
  id: idProp,
  inputComponent,
  inputProps,
  inputSize,
  maxRows,
  minRows,
  multiline = false,
  name,
  onChange,
  placeholder,
  readOnly,
  required: requiredProp,
  resize = false,
  rows,
  size: sizeProp,
  type = 'text',
  value,
  variant: variantProp,
  className,
  style,
  slotProps,
  'aria-describedby': ariaDescribedby,
  ...rest
}: Readonly<TextInputProps>) {
  // The `data-*` and `aria-*` attributes go to the native element, the one the user types in; the
  // style props and `style` and `className` go to the frame, the visible box around it.
  const [attributes, spaceProps] = splitAttributes(rest)
  // Resolve form-field props through context (Form → FormControl → explicit). Explicit
  // props win; `color` keeps TextInput's own default since its domain is palette-only.
  const fc = useFormControl({
    id: idProp,
    error: errorProp,
    disabled: disabledProp,
    required: requiredProp,
    size: sizeProp,
    fullWidth: fullWidthProp,
    color: colorProp,
    textColor: textColorProp,
  })
  const { id, error, disabled, required, size, fullWidth } = fc
  const theme = useTheme()
  const color = fc.color ?? themeDefault(theme, 'color', 'primary')
  // Left undefined so the value falls back to the accent color's `main`.
  const textColor = fc.textColor
  const variant = variantProp ?? themeDefault(theme, 'inputVariant', 'default')

  const isAutoResize = resize
  // rows > 1 implicitly enables multiline; rows === 1 stays as <input>
  const isMultiline = multiline || (rows !== undefined && Number(rows) > 1)
  const isTextarea = (isAutoResize || isMultiline) && (!type || type === 'text')

  const rootClassName = [className, classes?.root].filter(Boolean).join(' ') || undefined
  const resolvedInputComponent = inputComponent ?? components?.Input

  const inputElProps = {
    ...inputProps,
    id,
    name,
    disabled,
    required,
    autoComplete,
    autoFocus,
    placeholder,
    readOnly,
    onChange,
    value,
    ...mergeOverrides(
      { className: inputProps?.className },
      { className: classes?.input },
      slotProps?.input
    ),
    ...attributes,
    type: isTextarea ? undefined : type,
    rows: isMultiline && rows !== undefined ? Number(rows) : undefined,
    size,
    'aria-describedby':
      ariaDescribedby ?? inputProps?.['aria-describedby'] ?? fc['aria-describedby'],
  }

  let inputElement = (
    <StyledInput
      inputComponent={resolvedInputComponent}
      // One character wide unless asked for more: the field is as wide as `theme.defaults.inputMinWidth`,
      // as every input is, not as wide as twenty characters of its font.
      inputSize={inputSize ?? (resolvedInputComponent ? undefined : 1)}
      {...inputElProps}
    />
  )
  if (isTextarea) {
    inputElement = isAutoResize ? (
      <StyledAutoResizeTextarea
        {...inputElProps}
        cols={1}
        minRows={minRows ?? rows}
        maxRows={maxRows}
      />
    ) : (
      <StyledTextarea {...inputElProps} cols={1} />
    )
  }

  return (
    <TextInputRoot
      as={components?.Root}
      color={color}
      textColor={textColor}
      variant={variant}
      error={error}
      disabled={disabled}
      fullWidth={fullWidth}
      borderRadius={borderRadius}
      {...mergeOverrides(slotProps?.root, { style, className: rootClassName })}
      {...spaceProps}
    >
      {inputElement}
    </TextInputRoot>
  )
}
