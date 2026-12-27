'use client'

import { useEffect, useRef } from 'react'
import { useFormControl } from '@gild-ui/react-core/FormControl'
import { space, type SpaceProps } from '@soroush.tech/styled-system'
import type { Theme } from '@gild-ui/shared/theme/themes'
import { styled } from '@gild-ui/react-core/style/styled'
import { mergeOverrides } from '@gild-ui/react-core/style/overrides'
import { useDefaultProps } from '@gild-ui/react-core/theme/hooks/useDefaultProps'
import {
  checkboxBaseStyles,
  checkboxColorStyles,
  checkboxFullWidthStyles,
  checkboxIconClasses,
  checkboxIconShouldForwardProp,
  checkboxIconStyles,
  checkboxInputStyles,
  checkboxLabelShouldForwardProp,
  checkboxLabelStyles,
  checkboxShouldForwardProp,
  type CheckboxStyleProps,
} from '@gild-ui/shared/styles/Checkbox'
import type { CheckboxProps, CheckboxSize } from '@gild-ui/react-core/Checkbox/Checkbox.types'
import { splitAttributes } from '@gild-ui/shared/dom/splitAttributes'

export type { CheckboxProps } from '@gild-ui/react-core/Checkbox/Checkbox.types'

// Glyph size comes from theme.icon - mapped over theme.sizes, so augmenting a
// size key forces the matching icon size to be supplied by the theme.

// ─── Default icons ────────────────────────────────────────────────────────────

const UncheckedIcon = () => (
  <svg viewBox="0 0 18 18" width="1em" height="1em" fill="none" aria-hidden="true">
    <rect x="1.5" y="1.5" width="15" height="15" rx="2.5" stroke="currentColor" strokeWidth="1.5" />
  </svg>
)

const CheckedIcon = () => (
  <svg viewBox="0 0 18 18" width="1em" height="1em" aria-hidden="true">
    <rect width="18" height="18" rx="3" fill="currentColor" />
    <path
      className={checkboxIconClasses.mark}
      d="M4.5 9L7.5 12L13.5 6"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  </svg>
)

const IndeterminateIcon = () => (
  <svg viewBox="0 0 18 18" width="1em" height="1em" aria-hidden="true">
    <rect width="18" height="18" rx="3" fill="currentColor" />
    <rect className={checkboxIconClasses.mark} x="4.5" y="8.1" width="9" height="1.8" rx="0.9" />
  </svg>
)

// ─── Styled sub-components ────────────────────────────────────────────────────

const HiddenInput = styled('input', {
  name: 'Checkbox',
  slot: 'input',
  label: 'CheckboxInput',
})(checkboxInputStyles)

const CheckboxIconWrapper = styled('span', {
  name: 'Checkbox',
  slot: 'icon',
  label: 'CheckboxIcon',
  shouldForwardProp: checkboxIconShouldForwardProp,
})<{ size?: CheckboxSize }>(checkboxIconStyles)

// The label text: the text around it, unless the field has a text color of its own.
const CheckboxLabel = styled('span', {
  name: 'Checkbox',
  slot: 'label',
  label: 'CheckboxLabel',
  shouldForwardProp: checkboxLabelShouldForwardProp,
})<{ textColor?: keyof Theme['text'] }>(checkboxLabelStyles)

const CheckboxRoot = styled('label', {
  name: 'Checkbox',
  label: 'Checkbox',
  shouldForwardProp: checkboxShouldForwardProp,
  systemProps: [space],
})<Omit<CheckboxStyleProps, 'theme'> & SpaceProps>(
  checkboxBaseStyles,
  checkboxColorStyles,
  checkboxFullWidthStyles
)

// ─── Public component ─────────────────────────────────────────────────────────

export function Checkbox({
  checked,
  defaultChecked,
  disabled: disabledProp,
  color: colorProp,
  textColor: textColorProp,
  size: sizeProp,
  fullWidth: fullWidthProp,
  indeterminate = false,
  icon,
  checkedIcon,
  onChange,
  id: idProp,
  required: requiredProp,
  name,
  value,
  children,
  className,
  style,
  slotProps,
  'aria-describedby': ariaDescribedby,
  ...rest
}: Readonly<CheckboxProps>) {
  // The `data-*` and `aria-*` attributes go to the input, the element with the role; the style props
  // place the label around it.
  const [attributes, spaceProps] = splitAttributes(rest)
  // Resolve form-field props through context (Form → FormControl → explicit). `color` is
  // resolved after them: the theme's `defaultProps`, else `'default'`; `error` has no visual here.
  const fc = useFormControl({
    id: idProp,
    disabled: disabledProp,
    required: requiredProp,
    size: sizeProp,
    fullWidth: fullWidthProp,
    textColor: textColorProp,
  })
  const { id, disabled, required, size, fullWidth } = fc
  const dp = useDefaultProps('Checkbox')
  const color = colorProp ?? fc.color ?? dp.color ?? 'default'
  const describedBy = ariaDescribedby ?? fc['aria-describedby']

  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    inputRef.current!.indeterminate = indeterminate
  }, [indeterminate])

  return (
    <CheckboxRoot
      color={color}
      size={size}
      disabled={disabled}
      fullWidth={fullWidth}
      {...mergeOverrides(slotProps?.root, { style, className })}
      {...spaceProps}
    >
      <HiddenInput
        {...slotProps?.input}
        {...attributes}
        ref={inputRef}
        type="checkbox"
        checked={checked}
        defaultChecked={defaultChecked}
        disabled={disabled}
        id={id}
        required={required}
        name={name}
        value={value}
        onChange={onChange}
        data-indeterminate={indeterminate || undefined}
        aria-describedby={describedBy}
      />
      <CheckboxIconWrapper size={size} {...slotProps?.icon}>
        <span className={checkboxIconClasses.unchecked}>{icon ?? <UncheckedIcon />}</span>
        <span className={checkboxIconClasses.checked}>{checkedIcon ?? <CheckedIcon />}</span>
        <span className={checkboxIconClasses.indeterminate}>
          <IndeterminateIcon />
        </span>
      </CheckboxIconWrapper>
      {children != null && (
        <CheckboxLabel textColor={fc.textColor} {...slotProps?.label}>
          {children}
        </CheckboxLabel>
      )}
    </CheckboxRoot>
  )
}
