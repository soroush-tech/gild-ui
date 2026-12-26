'use client'

import { useContext, useState, type FocusEvent } from 'react'
import { themeDefault } from '@gild-ui/core/theme'
import { splitAttributes } from '@gild-ui/shared/dom/splitAttributes'
import { createShouldForwardProp } from '@gild-ui/shared/styles/shouldForwardProp'
import { textInputShouldForwardProp, textInputSystemProps } from '@gild-ui/shared/styles/TextInput'
import { BaseTextInput, BaseView } from '../base'
import { alpha, useTheme } from '../engine/styleEngine'
import { FormControlContext } from '../FormControl/FormControlContext'
import { useFormControl } from '../FormControl/useFormControl'
import { mergeOverrides } from '../style/overrides'
import { styled } from '../style/styled'
import { systemParsers } from '../style/systemProps'
import {
  textInputFieldStyles,
  textInputFrameStyles,
  type TextInputFieldProps,
  type TextInputFrameProps,
} from './TextInput.styles'
import type { TextInputProps } from '@gild-ui/react-core/TextInput/TextInput.types'

// The frame: the visible box with the border, which a phone tells of the field's focus (`focused`).
const TextInputRoot = styled(BaseView, {
  name: 'TextInput',
  label: 'TextInput',
  shouldForwardProp: textInputShouldForwardProp,
  systemProps: systemParsers(textInputSystemProps),
})<TextInputFrameProps & { focused?: boolean }>(...textInputFrameStyles)

// The field the user types in: an `input` or a `textarea` on the web, the platform's text input on a
// phone. Its size token and colors drive its styles and are not passed on.
const TextInputField = styled(BaseTextInput, {
  name: 'TextInput',
  slot: 'input',
  label: 'TextInputInput',
  shouldForwardProp: createShouldForwardProp(['size', 'color', 'textColor', 'isTextarea']),
})<TextInputFieldProps>(...textInputFieldStyles)

/**
 * A text field with the variants of the theme: a frame (the border, the ground, the focus look) around
 * the field the user types in. Inside a FormControl it takes the field's state, its label and its helper
 * text. Its props are `@gild-ui/react`'s.
 */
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
  // The `data-*` and `aria-*` attributes go to the field, the one the user types in; the style props and
  // `style` and `className` go to the frame, the visible box around it.
  const [attributes, spaceProps] = splitAttributes(rest)
  // Resolve form-field props through context (Form -> FormControl -> explicit). Explicit props win;
  // `color` keeps TextInput's own default since its domain is palette-only.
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
  const field = useContext(FormControlContext)
  const { id, error, disabled, required, size, fullWidth } = fc
  const theme = useTheme()
  const color = fc.color ?? themeDefault(theme, 'color', 'primary')
  // Left undefined so the value falls back to the accent color's `main`.
  const textColor = fc.textColor
  const variant = variantProp ?? themeDefault(theme, 'inputVariant', 'default')
  // A phone's frame reports no focus of its own: the field tells it.
  const [focused, setFocused] = useState(false)

  // An own `type` or `placeholder` wins only when it is given: one left out keeps that of `inputProps`.
  const type = typeProp ?? inputProps?.type ?? 'text'
  // rows > 1 implicitly enables multiline; rows === 1 stays one line.
  const isMultiline = multiline || (rows !== undefined && Number(rows) > 1)
  const isTextarea = (resize || isMultiline) && (!type || type === 'text')
  const isAutoResize = resize && isTextarea
  const rootClassName = [className, classes?.root].filter(Boolean).join(' ') || undefined
  // The element in place of the field's own: one line only, as a field of many lines is the platform's.
  const host = isTextarea ? undefined : (inputComponent ?? components?.Input)
  // One character wide unless asked for more: the field is as wide as `theme.defaults.inputMinWidth`,
  // as every input is, not as wide as twenty characters of its font. None with a host of its own.
  const defaultInputSize = host ? undefined : 1
  const tone = textColor ? theme.text[textColor] : theme.palette[color].main
  const { onFocus, onBlur } = inputProps ?? {}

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
      focused={focused}
      {...mergeOverrides(slotProps?.root, { style, className: rootClassName })}
      {...spaceProps}
    >
      <TextInputField
        {...inputProps}
        id={id}
        name={name}
        disabled={disabled}
        required={required}
        autoComplete={autoComplete}
        autoFocus={autoFocus}
        placeholder={placeholder ?? inputProps?.placeholder}
        readOnly={readOnly}
        onChange={onChange}
        value={value}
        {...mergeOverrides(
          { className: inputProps?.className },
          { className: classes?.input },
          slotProps?.input
        )}
        {...attributes}
        as={isTextarea ? 'textarea' : undefined}
        host={host}
        type={isTextarea ? undefined : type}
        rows={isMultiline && rows !== undefined ? Number(rows) : undefined}
        cols={isTextarea ? 1 : undefined}
        inputSize={isTextarea ? undefined : (inputSize ?? defaultInputSize)}
        autoResize={isAutoResize || undefined}
        minRows={isAutoResize ? (minRows ?? rows) : undefined}
        maxRows={isAutoResize ? maxRows : undefined}
        size={size}
        color={color}
        textColor={textColor}
        isTextarea={isTextarea}
        placeholderTextColor={alpha(tone, 0.5)}
        // A phone has no `<label for>` and no `aria-describedby`: its screen reader names the field by
        // its FormLabel's text (and id) and reads its FormHelperText's text as a hint. An own
        // `aria-label` or `aria-labelledby` wins.
        accessibilityLabel={field?.labelText}
        accessibilityHint={field?.helperText}
        accessibilityLabelledBy={fc.labelId}
        aria-describedby={
          ariaDescribedby ?? inputProps?.['aria-describedby'] ?? fc['aria-describedby']
        }
        onFocus={(event: FocusEvent<HTMLInputElement & HTMLTextAreaElement>) => {
          setFocused(true)
          onFocus?.(event)
        }}
        onBlur={(event: FocusEvent<HTMLInputElement & HTMLTextAreaElement>) => {
          setFocused(false)
          onBlur?.(event)
        }}
      />
    </TextInputRoot>
  )
}
