'use client'

import type { ChangeEvent, ComponentType } from 'react'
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
} from '@gild-ui/shared/styles/NativeSelect'
import { BaseView } from '../base'
import { useTheme, type SharedStyleObject } from '../engine/styleEngine'
import { useFormControl } from '../FormControl/useFormControl'
import { Icon } from '../Icon'
import { mergeOverrides } from '../style/overrides'
import { styled } from '../style/styled'
import { systemParsers } from '../style/systemProps'
import type { NativeSelectComponent } from './NativeSelect.types'

type Loose = ComponentType<Record<string, unknown>>

/**
 * A style of `@gild-ui/react`'s `NativeSelect`, drawn by the web alone: this file is the web's twin,
 * which a phone never loads, so its looks are the browser's `<select>`'s, as they are there.
 */
const onWebOnly =
  (style: object) =>
  (props: Record<string, unknown>): SharedStyleObject =>
    ({
      web: typeof style === 'function' ? (style as (props: object) => object)(props) : style,
    }) as SharedStyleObject

const NativeSelectRoot = styled(BaseView, {
  name: 'NativeSelect',
  label: 'NativeSelect',
  shouldForwardProp: nativeSelectShouldForwardProp,
  systemProps: systemParsers(nativeSelectSystemProps),
})(...nativeSelectStyles.map(onWebOnly)) as unknown as Loose

// The browser's own `<select>`, borderless in its frame.
const StyledNativeSelect = styled(BaseView, {
  name: 'NativeSelect',
  slot: 'select',
  label: 'NativeSelectSelect',
  shouldForwardProp: (prop, isAttribute) =>
    nativeSelectShouldForwardSelectProp(prop) && isAttribute(prop),
})(...nativeSelectSelectStyles.map(onWebOnly)) as unknown as Loose

const DropdownIcon = styled(Icon, {
  name: 'NativeSelect',
  slot: 'icon',
  label: 'NativeSelectIcon',
})(onWebOnly(nativeSelectIconStyles)) as unknown as Loose

/**
 * A form select drawn by the browser: its own `<select>` in a themed frame, with an icon at its end.
 * Its value, its list and the way it opens are the browser's, and it works with scripts off. It takes
 * the field state of the `FormControl` and `Form` around it. On a phone, `Select`'s list. Its props are
 * `@gild-ui/react`'s.
 */
export const NativeSelect: NativeSelectComponent = ({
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
}) => {
  // The `data-*` and `aria-*` attributes go to the `<select>`, the element the user works; the style
  // props and `style` and `className` go to the frame, the visible box around it.
  const [attributes, spaceProps] = splitAttributes(rest)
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
        as="select"
        id={id}
        name={name}
        disabled={disabled}
        required={required}
        sizeToken={size}
        bg={bg}
        textColor={textColor}
        accent={color}
        value={value}
        // With a placeholder, an empty choice is the placeholder's option.
        defaultValue={nativeSelectDefault(value, defaultValue, placeholder)}
        // The browser gives the value as text: the option's own value comes back, a number a number.
        onChange={(event: ChangeEvent<HTMLSelectElement>) =>
          onChange?.(nativeSelectValueOf(options, event.target.value))
        }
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
