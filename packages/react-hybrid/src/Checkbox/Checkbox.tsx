'use client'

import { useState, type ChangeEvent } from 'react'
import { space } from '@soroush.tech/styled-system'
import { splitAttributes } from '@gild-ui/shared/dom/splitAttributes'
import {
  checkboxIconClasses,
  checkboxShouldForwardProp,
  checkboxState,
} from '@gild-ui/shared/styles/Checkbox'
import { createShouldForwardProp } from '@gild-ui/shared/styles/shouldForwardProp'
import { BaseInline, BaseText, ControlRoot } from '../base'
import type { StyleTheme } from '../engine/styleEngine'
import { useFormControl } from '../FormControl/useFormControl'
import { mergeOverrides } from '../style/overrides'
import { styled } from '../style/styled'
import { systemParsers } from '../style/systemProps'
import {
  checkboxMarkRules,
  controlIconStyles,
  controlLabelStyles,
  controlRootStyles,
  controlTone,
  type ControlIconStyleProps,
  type ControlLabelStyleProps,
  type ControlRootStyleProps,
} from './Checkbox.styles'
import { Box, CheckMark, Dash, Mark } from './marks'
import type { CheckboxProps } from '@gild-ui/react-core/Checkbox/Checkbox.types'

// The root keeps its look props off the element, but `disabled`, which the control reads.
const CheckboxRoot = styled(ControlRoot, {
  name: 'Checkbox',
  label: 'Checkbox',
  shouldForwardProp: (prop, isAttribute) =>
    prop === 'disabled' || checkboxShouldForwardProp(prop, isAttribute),
  systemProps: systemParsers([space]),
})<ControlRootStyleProps>(controlRootStyles(3), checkboxMarkRules)

const CheckboxIcon = styled(BaseInline, {
  name: 'Checkbox',
  slot: 'icon',
  label: 'CheckboxIcon',
  shouldForwardProp: createShouldForwardProp(['size']),
})<ControlIconStyleProps>(controlIconStyles)

const CheckboxLabel = styled(BaseText, {
  name: 'Checkbox',
  slot: 'label',
  label: 'CheckboxLabel',
  shouldForwardProp: createShouldForwardProp(['color', 'textColor']),
})<ControlLabelStyleProps>(controlLabelStyles)

/**
 * A checkbox: its box, unchecked, checked or indeterminate, and its label. On the web a label around a
 * hidden native checkbox, which holds the state; on a phone the platform's pressable with the role of a
 * checkbox. Inside a FormControl it takes the field's state. Its props are `@gild-ui/react`'s.
 */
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
  // The `data-*` and `aria-*` attributes go to the element with the role (the input on the web, the
  // pressable on a phone); the style props place the root.
  const [attributes, spaceProps] = splitAttributes(rest)
  const fc = useFormControl({
    id: idProp,
    disabled: disabledProp,
    required: requiredProp,
    size: sizeProp,
    fullWidth: fullWidthProp,
    textColor: textColorProp,
  })
  const { id, disabled, required, size, fullWidth } = fc
  const color = colorProp ?? fc.color
  // The state a phone draws and tells; the web's input keeps its own, which its selectors draw.
  const [own, setOwn] = useState(defaultChecked ?? false)
  const isChecked = checked ?? own
  const state = checkboxState(isChecked, indeterminate)
  // The web's follows a switch of themes: a function of the theme of the styles.
  const tone = (styleTheme: StyleTheme) => controlTone(styleTheme, color)

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setOwn(event.target.checked)
    onChange?.(event)
  }

  return (
    <CheckboxRoot
      type="checkbox"
      themeName="Checkbox"
      checked={checked}
      defaultChecked={defaultChecked}
      isChecked={isChecked}
      indeterminate={indeterminate}
      disabled={disabled}
      required={required}
      name={name}
      value={value}
      id={id}
      color={color}
      fullWidth={fullWidth}
      labelledBy={children == null ? fc.labelId : undefined}
      inputProps={{
        ...slotProps?.input,
        ...attributes,
        'aria-describedby': ariaDescribedby ?? fc['aria-describedby'],
      }}
      onChange={handleChange}
      {...mergeOverrides(slotProps?.root, { style, className })}
      {...spaceProps}
    >
      <CheckboxIcon size={size} {...mergeOverrides(slotProps?.icon)}>
        <Mark className={checkboxIconClasses.unchecked} isShown={state === 'unchecked'}>
          {icon ?? <Box tone={tone} isFilled={false} />}
        </Mark>
        <Mark className={checkboxIconClasses.checked} isShown={state === 'checked'}>
          {checkedIcon ?? (
            <Box tone={tone} isFilled>
              <CheckMark tone="white" />
            </Box>
          )}
        </Mark>
        <Mark className={checkboxIconClasses.indeterminate} isShown={state === 'indeterminate'}>
          <Box tone={tone} isFilled>
            <Dash />
          </Box>
        </Mark>
      </CheckboxIcon>
      {children != null && (
        <CheckboxLabel color={color} textColor={fc.textColor} {...mergeOverrides(slotProps?.label)}>
          {children}
        </CheckboxLabel>
      )}
    </CheckboxRoot>
  )
}
