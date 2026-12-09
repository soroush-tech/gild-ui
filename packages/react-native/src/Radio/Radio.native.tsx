import { space } from '@soroush.tech/styled-system'
import { splitAttributes } from '@gild-ui/shared/dom/splitAttributes'
import { radioShouldForwardProp } from '@gild-ui/shared/styles/Radio'
import { selectionColor } from '@gild-ui/shared/styles/selectionControl'
import type { StyleTheme } from '@gild-ui/shared/theme/themes'
import { mergeOverrides } from '../platform/overrides'
import { styled } from '../../../react/src/style/styled'
import { useTheme } from '../../../react/src/styleEngine'
import { useFormControl } from '../../../react/src/FormControl'
import type { RadioColor, RadioProps, RadioSize } from '../../../react/src/Radio/Radio.types'
import {
  changeEvent,
  controlIconStyles,
  controlLabelShouldForwardProp,
  controlLabelStyles,
  controlRootShouldForwardProp,
  controlRootStyles,
  useChecked,
} from '../Checkbox/selectionControl'

// The phone's Radio, over the same props as the web's: a platform `Pressable`, a radio to the screen
// reader (`role="radio"`, `aria-checked`), a row of its ring and its label. A phone has no `<input>`
// and no group by `name`: the Pressable is the element with the role, so the `data-*` and `aria-*`
// attributes, `inputProps`' and `slotProps.input`'s go to it, and a group is the app's - each radio
// `checked` by the value the app holds, set in `onChange`. Without `checked`, a radio keeps its own
// state, chosen once pressed. Pressing a chosen radio does nothing, as on the web. The ring and its dot
// are drawn with views in the control's color; `icon` and `checkedIcon` take the place of the drawing
// of their state. The label is a `Text` in the field's text color, else the control's. `name`, `value`
// and `id` reach `onChange` as `event.target`. A phone has no `aria-describedby`, arrow keys between
// radios, focus ring or transition.

const RadioRoot = styled('button', {
  name: 'Radio',
  label: 'Radio',
  shouldForwardProp: controlRootShouldForwardProp(radioShouldForwardProp),
  systemProps: [space],
})<{ color?: RadioColor; size: RadioSize; disabled: boolean }>(controlRootStyles)

const RadioIcon = styled('div', { name: 'Radio', slot: 'icon', label: 'RadioIcon' })(
  controlIconStyles
)

const RadioLabel = styled('span', {
  name: 'Radio',
  slot: 'label',
  label: 'RadioLabel',
  shouldForwardProp: controlLabelShouldForwardProp,
})(controlLabelStyles)

/** The ring of an unchecked radio, or the filled disc of a checked one. */
const Ring = styled('div', {
  label: 'RadioRing',
  shouldForwardProp: (prop) => prop !== 'tone' && prop !== 'filled',
})(({ tone, filled }: { tone: string; filled: boolean }) =>
  filled
    ? {
        width: '100%',
        height: '100%',
        borderRadius: 9999,
        backgroundColor: tone,
        alignItems: 'center',
        justifyContent: 'center',
      }
    : { width: '84%', height: '84%', borderRadius: 9999, borderWidth: 1.5, borderColor: tone }
)

const Dot = styled('div', { label: 'RadioDot' })({
  width: '44%',
  height: '44%',
  borderRadius: 9999,
  backgroundColor: 'white',
})

/**
 * @description A radio: its ring, chosen or not, and its label. Its field's state comes from the
 * `FormControl` and `Form` around it.
 */
export function Radio({
  checked: checkedProp,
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
  // A phone has no `aria-describedby`: accepted and not used.
  'aria-describedby': _ariaDescribedby,
  'aria-labelledby': ariaLabelledby,
  ...rest
}: Readonly<RadioProps>) {
  const theme = useTheme() as unknown as StyleTheme
  // The `data-*` and `aria-*` attributes go to the Pressable, the element with the role; the style
  // props place it.
  const [attributes, spaceProps] = splitAttributes(rest)
  const fc = useFormControl({
    id: idProp,
    disabled: disabledProp,
    required: requiredProp,
    size: sizeProp,
    textColor: textColorProp,
  })
  const { id, disabled, size } = fc
  const color = colorProp ?? fc.color
  const [checked, setChecked] = useChecked(checkedProp, false)
  const tone = selectionColor(theme, color)
  // The attributes of the input that name or describe it; the rest are an element's a phone has not.
  const [inputAttributes] = splitAttributes({ ...inputProps, ...slotProps?.input })

  const choose = (press: object) => {
    if (checked) return
    setChecked(true)
    onChange?.(changeEvent(press, { checked: true, name, value, id }))
  }

  const drawing = checked
    ? (checkedIcon ?? (
        <Ring tone={tone} filled>
          <Dot />
        </Ring>
      ))
    : (icon ?? <Ring tone={tone} filled={false} />)

  return (
    <RadioRoot
      role="radio"
      aria-checked={checked}
      aria-labelledby={ariaLabelledby ?? (children == null ? fc.labelId : undefined)}
      color={color}
      size={size}
      disabled={disabled}
      onClick={choose}
      {...mergeOverrides(slotProps?.root, { style, className })}
      {...inputAttributes}
      {...attributes}
      {...spaceProps}
    >
      <RadioIcon size={size} {...mergeOverrides(slotProps?.icon)}>
        {drawing}
      </RadioIcon>
      {children != null && (
        <RadioLabel
          tone={fc.textColor ? theme.text[fc.textColor] : tone}
          {...mergeOverrides(slotProps?.label)}
        >
          {children}
        </RadioLabel>
      )}
    </RadioRoot>
  )
}
