import { space } from '@soroush.tech/styled-system'
import { splitAttributes } from '@gild-ui/shared/dom/splitAttributes'
import {
  checkboxAriaChecked,
  checkboxShouldForwardProp,
  checkboxState,
} from '@gild-ui/shared/styles/Checkbox'
import { selectionColor } from '@gild-ui/shared/styles/selectionControl'
import type { StyleTheme } from '@gild-ui/shared/theme/themes'
import { mergeOverrides } from '../platform/overrides'
import { styled } from '../../../react/src/style/styled'
import { useTheme } from '../../../react/src/styleEngine'
import { useFormControl } from '../../../react/src/FormControl'
import type {
  CheckboxColor,
  CheckboxProps,
  CheckboxSize,
} from '../../../react/src/Checkbox/Checkbox.types'
import {
  changeEvent,
  controlIconStyles,
  controlLabelShouldForwardProp,
  controlLabelStyles,
  controlRootShouldForwardProp,
  controlRootStyles,
  useChecked,
} from './selectionControl'
import { CheckMark } from './marks'

// The phone's Checkbox, over the same props as the web's: a platform `Pressable`, a checkbox to the
// screen reader (`role="checkbox"`, `aria-checked`, `'mixed'` when indeterminate), a row of its box and
// its label. A phone has no `<input>`: the Pressable is the element with the role, so the `data-*` and
// `aria-*` attributes and `slotProps.input`'s go to it, and its state is the component's - `checked`
// when given, else its own from `defaultChecked`. The box is drawn with views in the control's color
// (a frame; filled, with a check or a dash); `icon` and `checkedIcon` take the place of the drawing of
// their state. The label is a `Text` in the field's text color, else the control's: a phone's text does
// not inherit it. `name`, `value` and `required` have no form to go to: `name`, `value` and `id` reach
// `onChange` as `event.target`. A phone has no `aria-describedby`; the focus ring and the transition
// have no phone form.

const CheckboxRoot = styled('button', {
  name: 'Checkbox',
  label: 'Checkbox',
  shouldForwardProp: controlRootShouldForwardProp(checkboxShouldForwardProp),
  systemProps: [space],
})<{ color?: CheckboxColor; size: CheckboxSize; disabled: boolean; fullWidth: boolean }>(
  controlRootStyles
)

const CheckboxIcon = styled('div', { name: 'Checkbox', slot: 'icon', label: 'CheckboxIcon' })(
  controlIconStyles
)

const CheckboxLabel = styled('span', {
  name: 'Checkbox',
  slot: 'label',
  label: 'CheckboxLabel',
  shouldForwardProp: controlLabelShouldForwardProp,
})(controlLabelStyles)

/** The frame of an unchecked box, or the filled box of a checked or indeterminate one. */
const Box = styled('div', {
  label: 'CheckboxBox',
  shouldForwardProp: (prop) => prop !== 'tone' && prop !== 'filled',
})(({ tone, filled }: { tone: string; filled: boolean }) =>
  filled
    ? {
        width: '100%',
        height: '100%',
        borderRadius: 3,
        backgroundColor: tone,
        alignItems: 'center',
        justifyContent: 'center',
      }
    : { width: '84%', height: '84%', borderRadius: 2.5, borderWidth: 1.5, borderColor: tone }
)

const Dash = styled('div', { label: 'CheckboxDash' })({
  width: '50%',
  height: 2,
  borderRadius: 1,
  backgroundColor: 'white',
})

/**
 * @description A checkbox: its box, checked, unchecked or indeterminate, and its label. Its field's
 * state comes from the `FormControl` and `Form` around it.
 */
export function Checkbox({
  checked: checkedProp,
  defaultChecked = false,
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
  // A phone has no `aria-describedby`: accepted and not used.
  'aria-describedby': _ariaDescribedby,
  'aria-labelledby': ariaLabelledby,
  ...rest
}: Readonly<CheckboxProps>) {
  const theme = useTheme() as unknown as StyleTheme
  // The `data-*` and `aria-*` attributes go to the Pressable, the element with the role; the style
  // props place it.
  const [attributes, spaceProps] = splitAttributes(rest)
  const fc = useFormControl({
    id: idProp,
    disabled: disabledProp,
    required: requiredProp,
    size: sizeProp,
    fullWidth: fullWidthProp,
    textColor: textColorProp,
  })
  const { id, disabled, size, fullWidth } = fc
  const color = colorProp ?? fc.color
  const [checked, setChecked] = useChecked(checkedProp, defaultChecked)
  const state = checkboxState(checked, indeterminate)
  const tone = selectionColor(theme, color)
  const { style: _inputStyle, className: _inputClass, ...inputAttributes } = slotProps?.input ?? {}

  const toggle = (press: object) => {
    const next = !checked
    setChecked(next)
    onChange?.(changeEvent(press, { checked: next, name, value, id }))
  }

  let drawing = icon ?? <Box tone={tone} filled={false} />
  if (state === 'checked')
    drawing = checkedIcon ?? (
      <Box tone={tone} filled>
        <CheckMark tone="white" />
      </Box>
    )
  if (state === 'indeterminate')
    drawing = (
      <Box tone={tone} filled>
        <Dash />
      </Box>
    )

  return (
    <CheckboxRoot
      role="checkbox"
      aria-checked={checkboxAriaChecked(state)}
      aria-labelledby={ariaLabelledby ?? (children == null ? fc.labelId : undefined)}
      color={color}
      size={size}
      disabled={disabled}
      fullWidth={fullWidth}
      onClick={toggle}
      {...mergeOverrides(slotProps?.root, { style, className })}
      {...inputAttributes}
      {...attributes}
      {...spaceProps}
    >
      <CheckboxIcon size={size} {...mergeOverrides(slotProps?.icon)}>
        {drawing}
      </CheckboxIcon>
      {children != null && (
        <CheckboxLabel
          tone={fc.textColor ? theme.text[fc.textColor] : tone}
          {...mergeOverrides(slotProps?.label)}
        >
          {children}
        </CheckboxLabel>
      )}
    </CheckboxRoot>
  )
}
