'use client'

import { type ComponentProps, type ElementType, type InputHTMLAttributes } from 'react'
import { TextAreaAutoResize } from './TextAreaAutoResize'
import { useFormControl } from '@gild-ui/react-core/FormControl'
import { styled } from '@gild-ui/react-core/style/styled'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import { themeDefault } from '@gild-ui/core/theme'
import { mergeOverrides } from '@gild-ui/react-core/style/overrides'
import { splitAttributes } from '@gild-ui/shared/dom/splitAttributes'
import {
  textInputInputStyles,
  textInputShouldForwardInputProp,
  textInputShouldForwardProp,
  textInputStyles,
  textInputSystemProps,
  textInputTextareaStyles,
  type TextInputRootProps,
} from '@gild-ui/shared/styles/TextInput'
import type { TextInputProps, TextInputSize } from '@gild-ui/react-core/TextInput/TextInput.types'

// ─── Native elements ──────────────────────────────────────────────────────────

// Separate styled components for input vs textarea avoid `as`-prop ambiguity;
// `as` is reserved for components.Root (see the shouldForwardProp list of the root).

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

type StyledInputProps = { size: TextInputSize }

const TextInputRoot = styled('div', {
  name: 'TextInput',
  label: 'TextInput',
  shouldForwardProp: textInputShouldForwardProp,
  systemProps: textInputSystemProps,
})<TextInputRootProps>(...textInputStyles)

const StyledInput = styled(InputBase, {
  name: 'TextInput',
  slot: 'input',
  label: 'TextInputInput',
})<StyledInputProps>(...textInputInputStyles)

// Fixed-rows only - scrolls when content overflows.
const StyledTextarea = styled('textarea', {
  name: 'TextInput',
  slot: 'input',
  label: 'TextInputTextarea',
  shouldForwardProp: textInputShouldForwardInputProp,
})<StyledInputProps>(...textInputTextareaStyles)

// Auto-grow - TextAreaAutoResize owns the resize behavior; style applied here.
const StyledAutoResizeTextarea = styled(TextAreaAutoResize, {
  name: 'TextInput',
  slot: 'input',
  label: 'TextInputTextarea',
  shouldForwardProp: textInputShouldForwardInputProp,
})<StyledInputProps>(...textInputTextareaStyles)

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
  type: typeProp,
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

  // An own `type` or `placeholder` wins only when it is given: one left out keeps that of `inputProps`.
  const type = typeProp ?? inputProps?.type ?? 'text'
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
    placeholder: placeholder ?? inputProps?.placeholder,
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
