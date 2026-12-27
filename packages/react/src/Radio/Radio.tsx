'use client'

import { useFormControl } from '@gild-ui/react-core/FormControl'
import { space, type SpaceProps } from '@soroush.tech/styled-system'
import { styled } from '@gild-ui/react-core/style/styled'
import type { Theme } from '@gild-ui/shared/theme/themes'
import { mergeOverrides } from '@gild-ui/react-core/style/overrides'
import { useDefaultProps } from '@gild-ui/react-core/theme/hooks/useDefaultProps'
import {
  radioBaseStyles,
  radioColorStyles,
  radioIconClasses,
  radioIconShouldForwardProp,
  radioIconStyles,
  radioInputStyles,
  radioLabelShouldForwardProp,
  radioLabelStyles,
  radioShouldForwardProp,
  type RadioStyleProps,
} from '@gild-ui/shared/styles/Radio'
import type { RadioProps, RadioSize } from '@gild-ui/react-core/Radio/Radio.types'
import { splitAttributes } from '@gild-ui/shared/dom/splitAttributes'

export type { RadioProps } from '@gild-ui/react-core/Radio/Radio.types'

// Glyph size comes from theme.icon - mapped over theme.sizes, so augmenting a
// size key forces the matching icon size to be supplied by the theme.

// ─── Default icons ────────────────────────────────────────────────────────────

const UncheckedIcon = () => (
  <svg viewBox="0 0 18 18" width="1em" height="1em" fill="none" aria-hidden="true">
    <circle cx="9" cy="9" r="7.5" stroke="currentColor" strokeWidth="1.5" />
  </svg>
)

const CheckedIcon = () => (
  <svg viewBox="0 0 18 18" width="1em" height="1em" aria-hidden="true">
    <circle cx="9" cy="9" r="7.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="9" cy="9" r="4" fill="currentColor" />
  </svg>
)

// ─── Styled sub-components ────────────────────────────────────────────────────

const HiddenInput = styled('input', { name: 'Radio', slot: 'input', label: 'RadioInput' })(
  radioInputStyles
)

const RadioIconWrapper = styled('span', {
  name: 'Radio',
  slot: 'icon',
  label: 'RadioIcon',
  shouldForwardProp: radioIconShouldForwardProp,
})<{ size?: RadioSize }>(radioIconStyles)

// The label text: the text around it, unless the field has a text color of its own.
const RadioLabel = styled('span', {
  name: 'Radio',
  slot: 'label',
  label: 'RadioLabel',
  shouldForwardProp: radioLabelShouldForwardProp,
})<{ textColor?: keyof Theme['text'] }>(radioLabelStyles)

const RadioRoot = styled('label', {
  name: 'Radio',
  label: 'Radio',
  shouldForwardProp: radioShouldForwardProp,
  systemProps: [space],
})<Omit<RadioStyleProps, 'theme'> & SpaceProps>(radioBaseStyles, radioColorStyles)

// ─── Public component ─────────────────────────────────────────────────────────

export function Radio({
  checked,
  disabled: disabledProp,
  color: colorProp,
  textColor: textColorProp,
  size: sizeProp,
  icon,
  checkedIcon,
  onChange,
  id: idProp,
  required: requiredProp,
  name,
  value,
  inputProps,
  children,
  className,
  style,
  slotProps,
  'aria-describedby': ariaDescribedby,
  ...rest
}: Readonly<RadioProps>) {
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
    textColor: textColorProp,
  })
  const { id, disabled, required, size } = fc
  const dp = useDefaultProps('Radio')
  const color = colorProp ?? fc.color ?? dp.color ?? 'default'
  const describedBy = ariaDescribedby ?? inputProps?.['aria-describedby'] ?? fc['aria-describedby']

  return (
    <RadioRoot
      color={color}
      size={size}
      disabled={disabled}
      {...mergeOverrides(slotProps?.root, { style, className })}
      {...spaceProps}
    >
      <HiddenInput
        {...inputProps}
        {...slotProps?.input}
        {...attributes}
        type="radio"
        checked={checked}
        disabled={disabled}
        id={id}
        required={required}
        name={name}
        value={value}
        onChange={onChange}
        aria-describedby={describedBy}
      />
      <RadioIconWrapper size={size} {...slotProps?.icon}>
        <span className={radioIconClasses.unchecked}>{icon ?? <UncheckedIcon />}</span>
        <span className={radioIconClasses.checked}>{checkedIcon ?? <CheckedIcon />}</span>
      </RadioIconWrapper>
      {children != null && (
        <RadioLabel textColor={fc.textColor} {...slotProps?.label}>
          {children}
        </RadioLabel>
      )}
    </RadioRoot>
  )
}
