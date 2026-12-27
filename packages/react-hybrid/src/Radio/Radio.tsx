'use client'

import { useState, type ChangeEvent } from 'react'
import { space } from '@soroush.tech/styled-system'
import { splitAttributes } from '@gild-ui/shared/dom/splitAttributes'
import { radioIconClasses, radioShouldForwardProp } from '@gild-ui/shared/styles/Radio'
import { createShouldForwardProp } from '@gild-ui/shared/styles/shouldForwardProp'
import { BaseInline, BaseText, ControlRoot, type ControlInputProps } from '../base'
import {
  controlIconStyles,
  controlLabelStyles,
  controlRootStyles,
  type ControlIconStyleProps,
  type ControlLabelStyleProps,
  type ControlRootStyleProps,
} from '../Checkbox/Checkbox.styles'
import { Box, Dot, Mark } from '../Checkbox/marks'
import type { StyleTheme } from '../engine/styleEngine'
import { useFormControl } from '../FormControl/useFormControl'
import { useDefaultProps } from '../hooks/useDefaultProps'
import { mergeOverrides } from '../style/overrides'
import { styled } from '../style/styled'
import { systemParsers } from '../style/systemProps'
import { radioMarkRules } from './Radio.styles'
import type { RadioProps } from '@gild-ui/react-core/Radio/Radio.types'

// The root keeps its look props off the element, but `disabled`, which the control reads.
const RadioRoot = styled(ControlRoot, {
  name: 'Radio',
  label: 'Radio',
  shouldForwardProp: (prop, isAttribute) =>
    prop === 'disabled' || radioShouldForwardProp(prop, isAttribute),
  systemProps: systemParsers([space]),
})<ControlRootStyleProps>(
  controlRootStyles('50%', radioIconClasses.unchecked, [radioIconClasses.checked]),
  radioMarkRules
)

const RadioIcon = styled(BaseInline, {
  name: 'Radio',
  slot: 'icon',
  label: 'RadioIcon',
  shouldForwardProp: createShouldForwardProp(['size']),
})<ControlIconStyleProps>(controlIconStyles)

const RadioLabel = styled(BaseText, {
  name: 'Radio',
  slot: 'label',
  label: 'RadioLabel',
  shouldForwardProp: createShouldForwardProp(['textColor']),
})<ControlLabelStyleProps>(controlLabelStyles)

/**
 * A radio: its ring, chosen or not, and its label. On the web a label around a hidden native radio,
 * grouped with the others of its `name`; on a phone the platform's pressable with the role of a radio,
 * whose group is the app's (`checked` from the value it holds). Inside a FormControl it takes the
 * field's state. Its props are `@gild-ui/react`'s.
 */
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
  // The `data-*` and `aria-*` attributes go to the element with the role (the input on the web, the
  // pressable on a phone); the style props place the root.
  const [attributes, spaceProps] = splitAttributes(rest)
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
  // The state a phone draws and tells, chosen once pressed; the web's input keeps its own, which its
  // group by `name` unchecks and its selectors draw.
  const [own, setOwn] = useState(false)
  const isChecked = checked ?? own
  // Unchecked, the controls' track; chosen, the ring and its dot in the palette color. The web's follows
  // a switch of themes: a function of the theme of the styles.
  const track = (styleTheme: StyleTheme) => styleTheme.control.track
  const tone = (styleTheme: StyleTheme) => styleTheme.palette[color].main

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setOwn(event.target.checked)
    onChange?.(event)
  }

  return (
    <RadioRoot
      type="radio"
      themeName="Radio"
      checked={checked}
      isChecked={isChecked}
      disabled={disabled}
      required={required}
      name={name}
      value={value}
      id={id}
      color={color}
      labelledBy={children == null ? fc.labelId : undefined}
      inputProps={{
        ...(inputProps as ControlInputProps),
        ...slotProps?.input,
        ...attributes,
        'aria-describedby':
          ariaDescribedby ?? inputProps?.['aria-describedby'] ?? fc['aria-describedby'],
      }}
      onChange={handleChange}
      {...mergeOverrides(slotProps?.root, { style, className })}
      {...spaceProps}
    >
      <RadioIcon size={size} {...mergeOverrides(slotProps?.icon)}>
        <Mark className={radioIconClasses.unchecked} isShown={!isChecked}>
          {icon ?? <Box tone={track} isFilled={false} isRound />}
        </Mark>
        <Mark className={radioIconClasses.checked} isShown={isChecked}>
          {checkedIcon ?? (
            <Box tone={tone} isFilled={false} isRound>
              <Dot tone={tone} />
            </Box>
          )}
        </Mark>
      </RadioIcon>
      {children != null && (
        <RadioLabel textColor={fc.textColor} {...mergeOverrides(slotProps?.label)}>
          {children}
        </RadioLabel>
      )}
    </RadioRoot>
  )
}
