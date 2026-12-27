import { space } from '@soroush.tech/styled-system'
import { splitAttributes } from '@gild-ui/shared/dom/splitAttributes'
import { radioShouldForwardProp } from '@gild-ui/shared/styles/Radio'
import { themeDefault } from '@gild-ui/core/theme'
import { mergeOverrides } from '../platform/overrides'
import { styled } from '@gild-ui/react-core/style/styled'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import { useFormControl } from '@gild-ui/react-core/FormControl'
import { useDefaultProps } from '@gild-ui/react-core/theme/hooks/useDefaultProps'
import type { RadioColor, RadioProps, RadioSize } from '@gild-ui/react-core/Radio/Radio.types'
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
// state, chosen once pressed. Pressing a chosen radio does nothing, as on the web. The ring is drawn
// with views in the controls' track, and chosen, the ring and its dot in its palette color's `main`;
// `icon` and `checkedIcon` take the place of the drawing of their state. The label is a `Text` in the
// field's text color, else the theme's. `name`, `value`
// and `id` reach `onChange` as `event.target`. A phone has no `aria-describedby`, arrow keys between
// radios, focus ring or transition.

const RadioRoot = styled('button', {
  name: 'Radio',
  label: 'Radio',
  shouldForwardProp: controlRootShouldForwardProp(radioShouldForwardProp),
  systemProps: [space],
})<{ color: RadioColor; size: RadioSize; disabled: boolean }>(controlRootStyles)

const RadioIcon = styled('div', { name: 'Radio', slot: 'icon', label: 'RadioIcon' })(
  controlIconStyles
)

const RadioLabel = styled('span', {
  name: 'Radio',
  slot: 'label',
  label: 'RadioLabel',
  shouldForwardProp: controlLabelShouldForwardProp,
})(controlLabelStyles)

/** The drawings keep their own prop off the platform view. */
const isViewProp = (prop: string) => prop !== 'tone'

/** The ring of a radio, which centres the dot of a chosen one. */
const Ring = styled('div', {
  label: 'RadioRing',
  shouldForwardProp: isViewProp,
})(({ tone }: { tone: string }) => ({
  width: '84%',
  height: '84%',
  borderRadius: 9999,
  borderWidth: 1.5,
  borderColor: tone,
  alignItems: 'center',
  justifyContent: 'center',
}))

const Dot = styled('div', {
  label: 'RadioDot',
  shouldForwardProp: isViewProp,
})(({ tone }: { tone: string }) => ({
  width: '50%',
  height: '50%',
  borderRadius: 9999,
  backgroundColor: tone,
}))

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
  const theme = useTheme()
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
  const dp = useDefaultProps('Radio')
  const color = colorProp ?? fc.color ?? dp.color ?? 'default'
  const [checked, setChecked] = useChecked(checkedProp, false)
  // Unchecked, the ring in the controls' track; chosen, the ring and its dot in the palette color.
  const tone = theme.palette[color].main
  // The attributes of the input that name or describe it; the rest are an element's a phone has not.
  const [inputAttributes] = splitAttributes({ ...inputProps, ...slotProps?.input })

  const choose = (press: object) => {
    if (checked) return
    setChecked(true)
    onChange?.(changeEvent(press, { checked: true, name, value, id }))
  }

  const drawing = checked
    ? (checkedIcon ?? (
        <Ring tone={tone}>
          <Dot tone={tone} />
        </Ring>
      ))
    : (icon ?? <Ring tone={theme.control.track} />)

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
          tone={theme.text[fc.textColor ?? themeDefault(theme, 'textColor', 'initial')]}
          {...mergeOverrides(slotProps?.label)}
        >
          {children}
        </RadioLabel>
      )}
    </RadioRoot>
  )
}
