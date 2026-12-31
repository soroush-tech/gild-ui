import { useEffect, useRef, type KeyboardEvent, type MouseEvent } from 'react'
import { selectionInputStyles } from '@gild-ui/shared/styles/selectionControl'
import { isSwitchToggleKey } from '@gild-ui/shared/styles/Switch'
import type { SharedStyleFunction, StyleTheme } from '../engine/styleEngine'
import { styled, themeStyles } from '../style/styled'
import type { ControlRootComponent, ControlRootProps } from './ControlRoot.types'

/** What an element of the control reads: the key of `theme.components` whose looks it takes. */
type SlotStyleProps = { themeName?: string }

/**
 * The looks of `theme.components[themeName].styleOverrides[slot]`, for an element of the control, as
 * `styled` gives a root of `name` its looks.
 */
const slotStyles =
  (slot: string): SharedStyleFunction<StyleTheme, SlotStyleProps> =>
  (props) =>
    typeof props.themeName === 'string'
      ? themeStyles(props.themeName, slot, undefined)(props)
      : null

// The native input of a control: in the markup for the form, the keyboard and the screen reader, and
// not seen. It takes a `style` of a sheet and a class, and the theme's looks of the slot `input`, as
// the slot `input` of a component does. A tag, which only the web has: a phone loads the `.native` file.
const Input = styled('input', { label: 'ControlInput' })<SlotStyleProps>(
  { web: selectionInputStyles },
  slotStyles('input')
)

// A name for the screen reader alone, in the label: not seen, and taking no room.
const HiddenText = styled('span', { label: 'ControlText' })<SlotStyleProps>(
  {
    web: {
      position: 'absolute',
      width: 1,
      height: 1,
      margin: -1,
      padding: 0,
      borderWidth: 0,
      overflow: 'hidden',
      clip: 'rect(0 0 0 0)',
      whiteSpace: 'nowrap',
    },
  },
  slotStyles('text')
)

/**
 * A control of the web: a `<label>` around a native input no one sees, which holds the state (`checked`
 * and `defaultChecked` as given, `indeterminate` as its property), so a press on the label, the keys,
 * the form and the screen reader work as the platform's. The input takes the input's props; a switch
 * toggles on Enter too. What only a phone reads is left out.
 */
function WebControlRoot({
  type,
  role = type,
  checked,
  defaultChecked,
  isChecked: _isChecked,
  indeterminate = false,
  disabled,
  required,
  name,
  value,
  id,
  inputProps = {},
  label,
  labelProps,
  labelledBy: _labelledBy,
  themeName,
  onPress,
  onChange,
  onPressIn: _onPressIn,
  onPressOut: _onPressOut,
  children,
  ...props
}: Readonly<ControlRootProps>) {
  const inputRef = useRef<HTMLInputElement>(null)
  useEffect(() => {
    inputRef.current!.indeterminate = indeterminate
  }, [indeterminate])
  const { onKeyDown, onClick, ...input } = inputProps

  const handleClick = (event: MouseEvent<HTMLInputElement>) => {
    onClick?.(event)
    // A key's click (Space on the input) has no position: it is no press.
    if (event.clientX === 0 && event.clientY === 0) return
    onPress?.(event)
  }
  // The native checkbox toggles on Space; a switch toggles on Enter too, as the ARIA pattern has it.
  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event)
    if (role !== 'switch' || !isSwitchToggleKey(event.key)) return
    event.preventDefault()
    event.currentTarget.click()
  }

  return (
    <label {...props}>
      <Input
        {...input}
        themeName={themeName}
        ref={inputRef}
        type={type}
        role={role === type ? undefined : role}
        checked={checked}
        defaultChecked={defaultChecked}
        disabled={disabled}
        required={required}
        name={name}
        value={value}
        id={id}
        onClick={handleClick}
        onChange={onChange}
        onKeyDown={handleKeyDown}
        data-indeterminate={indeterminate || undefined}
      />
      {label === undefined ? null : (
        <HiddenText {...labelProps} themeName={themeName}>
          {label}
        </HiddenText>
      )}
      {children}
    </label>
  )
}

/** A control: a label around its hidden native input, on the web. */
export const ControlRoot: ControlRootComponent = WebControlRoot
