import { space } from '@soroush.tech/styled-system'
import { splitAttributes } from '@gild-ui/shared/dom/splitAttributes'
import {
  checkboxAriaChecked,
  checkboxShouldForwardProp,
  checkboxState,
} from '@gild-ui/shared/styles/Checkbox'
import { themeDefault } from '@gild-ui/core/theme'
import { mergeOverrides } from '../platform/overrides'
import { styled } from '@gild-ui/react-core/style/styled'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import { useFormControl } from '@gild-ui/react-core/FormControl'
import { useDefaultProps } from '@gild-ui/react-core/theme/hooks/useDefaultProps'
import type {
  CheckboxColor,
  CheckboxProps,
  CheckboxSize,
} from '@gild-ui/react-core/Checkbox/Checkbox.types'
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
// when given, else its own from `defaultChecked`. The box is drawn with views: a frame in the controls'
// track; filled in its palette color's `main`, with a check or a dash in its `contrastText`; `icon` and
// `checkedIcon` take the place of the drawing of their state. The label is a `Text` in the field's text
// color, else the theme's: a phone's text does not inherit it. `name`, `value` and `required` have no form to go to: `name`, `value` and `id` reach
// `onChange` as `event.target`. A phone has no `aria-describedby`; the focus ring and the transition
// have no phone form.

const CheckboxRoot = styled('button', {
  name: 'Checkbox',
  label: 'Checkbox',
  shouldForwardProp: controlRootShouldForwardProp(checkboxShouldForwardProp),
  systemProps: [space],
})<{ color: CheckboxColor; size: CheckboxSize; disabled: boolean; fullWidth: boolean }>(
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

/** The drawings keep their own props off the platform view. */
const isViewProp = (prop: string) => prop !== 'tone' && prop !== 'filled'

/** The frame of an unchecked box, or the filled box of a checked or indeterminate one. */
const Box = styled('div', {
  label: 'CheckboxBox',
  shouldForwardProp: isViewProp,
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

const Dash = styled('div', {
  label: 'CheckboxDash',
  shouldForwardProp: isViewProp,
})(({ tone }: { tone: string }) => ({
  width: '50%',
  height: 2,
  borderRadius: 1,
  backgroundColor: tone,
}))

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
  const theme = useTheme()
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
  const dp = useDefaultProps('Checkbox')
  const color = colorProp ?? fc.color ?? dp.color ?? 'default'
  const [checked, setChecked] = useChecked(checkedProp, defaultChecked)
  const state = checkboxState(checked, indeterminate)
  // Unchecked, the box in the controls' track; checked, filled in the palette color's pair.
  const { main, contrastText } = theme.palette[color]
  const { style: _inputStyle, className: _inputClass, ...inputAttributes } = slotProps?.input ?? {}

  const toggle = (press: object) => {
    const next = !checked
    setChecked(next)
    onChange?.(changeEvent(press, { checked: next, name, value, id }))
  }

  let drawing = icon ?? <Box tone={theme.control.track} filled={false} />
  if (state === 'checked')
    drawing = checkedIcon ?? (
      <Box tone={main} filled>
        <CheckMark tone={contrastText} />
      </Box>
    )
  if (state === 'indeterminate')
    drawing = (
      <Box tone={main} filled>
        <Dash tone={contrastText} />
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
          tone={theme.text[fc.textColor ?? themeDefault(theme, 'textColor', 'initial')]}
          {...mergeOverrides(slotProps?.label)}
        >
          {children}
        </CheckboxLabel>
      )}
    </CheckboxRoot>
  )
}
