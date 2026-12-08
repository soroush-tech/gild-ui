import { useState, type FocusEvent } from 'react'
import { at, state } from '@umber-style/react-native'
import type { SpaceProps, LayoutProps } from '@soroush.tech/styled-system'
import { space, system } from '@soroush.tech/styled-system'
import { createShouldForwardProp, props } from '@soroush.tech/styled-system/should-forward-prop'
import { themeDefault } from '@gild-ui/core/theme'
import { useFormControl } from '../../../react/src/FormControl/useFormControl'
import { mergeOverrides } from '../platform/overrides'
import { splitAttributes } from '@gild-ui/shared/dom/splitAttributes'
import { alpha, styled } from '../../../react/src/style/styled'
import { useTheme } from '../../../react/src/styleEngine'
import type { StyleTheme, Theme } from '@gild-ui/shared/theme/themes'
import type {
  TextInputColor,
  TextInputSize,
  TextInputTextColor,
  TextInputVariant,
} from '@gild-ui/shared/props/TextInput'
import type { TextInputProps } from '../../../react/src/TextInput/TextInput.types'

// The phone's TextInput, over the same props as the web's: a `View` for the field (its border, its
// background, its focus color) around the platform's `TextInput`. `className`, `classes`,
// `components`, `inputComponent`, `inputSize`, `resize`, `minRows` and `maxRows` have nothing to
// land on: they are accepted and not used. A multiline field grows with its text.

interface RootProps extends SpaceProps, Pick<LayoutProps, 'width' | 'minWidth' | 'maxWidth'> {
  color: TextInputColor
  variant?: TextInputVariant
  error?: boolean
  disabled?: boolean
  fullWidth?: boolean
  borderRadius?: keyof Theme['radii']
  /** Whether the field has the focus: the root is told, as it reports no focus of its own. */
  focused?: boolean
}

const shouldForwardProp = createShouldForwardProp([
  ...props,
  'as',
  'color',
  'variant',
  'error',
  'disabled',
  'fullWidth',
  'focused',
])

const borderColor = (
  { theme, color, error }: RootProps & { theme: StyleTheme },
  key: 'light' | 'main'
) => (error ? theme.palette.error.main : theme.palette[color][key])

const rootStyles = (root: RootProps & { theme: StyleTheme }) => {
  const { theme, variant = 'default', borderRadius, fullWidth, disabled } = root
  const outline = { borderStyle: 'solid', borderColor: borderColor(root, 'light') } as const
  const borders = {
    outlined: { borderWidth: theme.borderWidths.thin, ...outline },
    underline: { borderBottomWidth: theme.borderWidths.thin, ...outline },
    default: {},
    text: {},
  }
  return {
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: themeDefault(theme, 'inputMinWidth', '12rem'),
    backgroundColor:
      variant === 'text'
        ? 'transparent'
        : theme.background[themeDefault(theme, 'inputBg', 'terminal')],
    ...borders[variant],
    ...((variant === 'default' || variant === 'outlined') && borderRadius
      ? { borderRadius: theme.radii[borderRadius] }
      : {}),
    ...(fullWidth ? { width: '100%' } : {}),
    ...(disabled ? { opacity: 0.5 } : {}),
    ...at(state('focused'), { borderColor: borderColor(root, 'main') }),
  } as const
}

const TextInputRoot = styled('div', {
  name: 'TextInput',
  label: 'TextInput',
  shouldForwardProp,
  systemProps: [space, system({ width: true, minWidth: true, maxWidth: true })],
})<RootProps>(
  // Named here, so the root keeps the focus the field tells it of (see `rootStyles`).
  at(state('focused'), {}),
  rootStyles
)

interface InputProps {
  size: TextInputSize
  color: TextInputColor
  textColor?: TextInputTextColor
  placeholderTextColor: ReturnType<typeof alpha>
  rows?: number
}

const shouldForwardInputProp = (prop: string) => !['size', 'color', 'textColor'].includes(prop)

const StyledInput = styled('input', {
  name: 'TextInput',
  slot: 'input',
  label: 'TextInputInput',
  shouldForwardProp: shouldForwardInputProp,
})<InputProps>(({ theme, size, color, textColor }) => {
  const s = theme.sizes[size]
  return {
    flex: 1,
    minWidth: 0,
    paddingTop: theme.space[s.paddingTop],
    paddingBottom: theme.space[s.paddingBottom],
    paddingLeft: theme.space[s.paddingLeft],
    paddingRight: theme.space[s.paddingRight],
    fontSize: theme.fontSizes[s.fontSize],
    color: textColor ? theme.text[textColor] : theme.palette[color].main,
  }
})

export function TextInput({
  autoComplete,
  autoFocus,
  borderRadius,
  color: colorProp,
  textColor: textColorProp,
  disabled: disabledProp,
  error: errorProp,
  fullWidth: fullWidthProp,
  id: idProp,
  inputProps,
  multiline = false,
  onChange,
  placeholder,
  readOnly,
  required: requiredProp,
  rows,
  size: sizeProp,
  type,
  value,
  variant: variantProp,
  style,
  slotProps,
  // Web-only: there is no class, element to replace or width in characters on a phone.
  className: _className,
  classes: _classes,
  components: _components,
  inputComponent: _inputComponent,
  inputSize: _inputSize,
  maxRows: _maxRows,
  minRows: _minRows,
  resize: _resize,
  name: _name,
  ...rest
}: Readonly<TextInputProps>) {
  // The `data-*` and `aria-*` attributes go to the field, the one the user types in (`data-testid` is its
  // `testID`); the style props and `style` go to the frame, the visible box around it.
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
  const theme = useTheme()
  const color = fc.color ?? themeDefault(theme, 'color', 'primary')
  const variant = variantProp ?? themeDefault(theme, 'inputVariant', 'default')
  const [focused, setFocused] = useState(false)
  // rows > 1 implies multiline, as on the web.
  const isMultiline = multiline || (rows !== undefined && Number(rows) > 1)
  const { onFocus, onBlur } = inputProps ?? {}

  return (
    <TextInputRoot
      color={color}
      variant={variant}
      error={fc.error}
      disabled={fc.disabled}
      fullWidth={fc.fullWidth}
      borderRadius={borderRadius}
      focused={focused}
      {...mergeOverrides(slotProps?.root, { style })}
      {...spaceProps}
    >
      <StyledInput
        {...inputProps}
        as={isMultiline ? 'textarea' : 'input'}
        id={fc.id}
        disabled={fc.disabled}
        autoComplete={autoComplete}
        autoFocus={autoFocus}
        // An own `type` or `placeholder` wins only when it is given: one left out keeps that of `inputProps`.
        placeholder={placeholder ?? inputProps?.placeholder}
        readOnly={readOnly}
        type={type ?? inputProps?.type ?? 'text'}
        rows={isMultiline && rows !== undefined ? Number(rows) : undefined}
        value={value === undefined ? undefined : String(value)}
        onChange={onChange}
        size={fc.size}
        color={color}
        textColor={fc.textColor}
        placeholderTextColor={alpha(
          fc.textColor ? theme.text[fc.textColor] : theme.palette[color].main,
          0.5
        )}
        {...mergeOverrides(slotProps?.input)}
        // A phone has no `<label for>`: the field names itself by its FormLabel, and is described by
        // its FormHelperText, while each is rendered. An own `aria-*` attribute wins.
        aria-labelledby={fc.labelId}
        aria-describedby={fc['aria-describedby']}
        {...attributes}
        onFocus={(event: FocusEvent<HTMLInputElement>) => {
          setFocused(true)
          onFocus?.(event)
        }}
        onBlur={(event: FocusEvent<HTMLInputElement>) => {
          setFocused(false)
          onBlur?.(event)
        }}
      />
    </TextInputRoot>
  )
}
