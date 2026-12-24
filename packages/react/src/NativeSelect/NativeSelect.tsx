'use client'

import { type ChangeEvent } from 'react'
import { useFormControl } from '@gild-ui/react-core/FormControl'
import { Icon } from '../Icon'
import { styled } from '@gild-ui/react-core/style/styled'
import { mergeOverrides } from '@gild-ui/react-core/style/overrides'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import { themeDefault } from '@gild-ui/core/theme'
import { splitAttributes } from '@gild-ui/shared/dom/splitAttributes'
import {
  nativeSelectDefault,
  nativeSelectIconStyles,
  nativeSelectSelectStyles,
  nativeSelectShouldForwardProp,
  nativeSelectShouldForwardSelectProp,
  nativeSelectStyles,
  nativeSelectSystemProps,
  nativeSelectValueOf,
  type NativeSelectRootProps,
  type NativeSelectSelectProps,
} from '@gild-ui/shared/styles/NativeSelect'
import type { NativeSelectProps } from '@gild-ui/react-core/NativeSelect/NativeSelect.types'

export type { NativeSelectProps } from '@gild-ui/react-core/NativeSelect/NativeSelect.types'

// ─── Root ─────────────────────────────────────────────────────────────────────

const NativeSelectRoot = styled('div', {
  name: 'NativeSelect',
  label: 'NativeSelect',
  shouldForwardProp: nativeSelectShouldForwardProp,
  systemProps: nativeSelectSystemProps,
})<NativeSelectRootProps>(...nativeSelectStyles)

// ─── Native select ────────────────────────────────────────────────────────────

const StyledNativeSelect = styled('select', {
  name: 'NativeSelect',
  slot: 'select',
  label: 'NativeSelectSelect',
  shouldForwardProp: nativeSelectShouldForwardSelectProp,
})<NativeSelectSelectProps>(...nativeSelectSelectStyles)

const DropdownIcon = styled(Icon, {
  name: 'NativeSelect',
  slot: 'icon',
  label: 'NativeSelectIcon',
})(nativeSelectIconStyles)

// ─── Public component ─────────────────────────────────────────────────────────

export function NativeSelect({
  options,
  value,
  defaultValue,
  onChange,
  placeholder,
  borderRadius,
  color: colorProp,
  textColor: textColorProp,
  bg,
  disabled: disabledProp,
  error: errorProp,
  fullWidth: fullWidthProp,
  iconName = 'expand_more',
  iconProps,
  selectProps,
  id: idProp,
  name,
  required: requiredProp,
  size: sizeProp,
  variant: variantProp,
  className,
  style,
  slotProps,
  'aria-describedby': ariaDescribedby,
  ...rest
}: Readonly<NativeSelectProps>) {
  // The `data-*` and `aria-*` attributes go to the `<select>`, the element the user works; the style
  // props and `style` and `className` go to the frame, the visible box around it.
  const [attributes, spaceProps] = splitAttributes(rest)
  // Resolve form-field props through context (Form → FormControl → explicit).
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

  // The DOM casts option values to strings - map back to the option's original
  // value so numeric options round-trip as numbers.
  const handleChange = (event: ChangeEvent<HTMLSelectElement>) => {
    onChange?.(nativeSelectValueOf(options, event.target.value))
  }

  // With a placeholder, an empty selection must resolve to the placeholder option.
  const uncontrolledDefault = nativeSelectDefault(value, defaultValue, placeholder)

  return (
    <NativeSelectRoot
      color={color}
      textColor={textColor}
      bg={bg}
      variant={variant}
      error={error}
      disabled={disabled}
      fullWidth={fullWidth}
      borderRadius={borderRadius}
      {...mergeOverrides(slotProps?.root, { style, className })}
      {...spaceProps}
    >
      <StyledNativeSelect
        {...selectProps}
        {...mergeOverrides({ className: selectProps?.className }, slotProps?.select)}
        {...attributes}
        id={id}
        name={name}
        disabled={disabled}
        required={required}
        sizeToken={size}
        bg={bg}
        textColor={textColor}
        accent={color}
        value={value}
        defaultValue={uncontrolledDefault}
        onChange={handleChange}
        aria-describedby={
          ariaDescribedby ?? selectProps?.['aria-describedby'] ?? fc['aria-describedby']
        }
      >
        {placeholder !== undefined && (
          <option value="" disabled hidden>
            {placeholder}
          </option>
        )}
        {options.map((option) => (
          <option key={String(option.value)} value={String(option.value)}>
            {option.label}
          </option>
        ))}
      </StyledNativeSelect>
      <DropdownIcon
        name={iconName}
        size={size}
        color="inherit"
        {...iconProps}
        {...mergeOverrides(
          { className: iconProps?.className, style: iconProps?.style },
          slotProps?.icon
        )}
      />
    </NativeSelectRoot>
  )
}
