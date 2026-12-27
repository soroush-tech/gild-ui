import {
  createElement,
  type ChangeEvent,
  type ComponentType,
  type FocusEvent,
  type MouseEvent,
} from 'react'
import { Pressable } from 'react-native'
import { splitAttributes } from '@gild-ui/shared/dom/splitAttributes'
import { toDataSet } from '@gild-ui/shared/hybrid/dataSet'
import { withTarget } from './withTarget'
import type { ControlRootComponent, ControlRootProps } from './ControlRoot.types'

/**
 * A control of a phone: the platform's pressable, with the role and the state (`aria-checked`, `'mixed'`
 * when indeterminate). A phone has no input: the input's `aria-*` attributes and `data-testid` are the
 * pressable's (but `aria-describedby`), the root's other `data-*` attributes its `dataSet`, and a press does what a click does to the web's input of
 * `type`: `onPress`, then a checkbox toggles, and a radio is chosen unless it is, with `event.target` as
 * an input's (`{ checked, name, value, id }`); the input's `onFocus` and `onBlur` follow a hardware
 * keyboard's focus, with the same target. What only the web reads (`checked`, `defaultChecked`,
 * `required`, a class) is left out.
 */
function PhoneControlRoot({
  type,
  role = type,
  checked: _checked,
  defaultChecked: _defaultChecked,
  isChecked,
  indeterminate = false,
  disabled,
  required: _required,
  name,
  value,
  id,
  inputProps = {},
  label,
  labelProps: _labelProps,
  labelledBy,
  themeName: _themeName,
  onPress,
  onChange,
  onPressIn,
  onPressOut,
  children,
  className: _className,
  'data-testid': rootTestId,
  ...props
}: ControlRootProps & { 'data-testid'?: string }) {
  const [attributes] = splitAttributes(inputProps)
  const {
    'data-testid': testId = rootTestId,
    'aria-describedby': _describedBy,
    'aria-labelledby': labelledByOwn = labelledBy,
    ...own
  } = attributes as Record<string, string | undefined>
  const aria = Object.fromEntries(Object.entries(own).filter(([key]) => key.startsWith('aria-')))

  const target = { checked: isChecked, name, value, id }
  const { onFocus, onBlur } = inputProps
  const press = (event: object) => {
    onPress?.(withTarget<MouseEvent<HTMLInputElement>>(event, target))
    if (type === 'radio' && isChecked) return
    const next = type === 'radio' || !isChecked
    onChange?.(withTarget<ChangeEvent<HTMLInputElement>>(event, { checked: next, name, value, id }))
  }

  return createElement(
    Pressable as ComponentType<Record<string, unknown>>,
    {
      ...toDataSet(props),
      testID: testId,
      role,
      'aria-checked': indeterminate ? 'mixed' : isChecked,
      'aria-label': label,
      'aria-labelledby': labelledByOwn,
      ...aria,
      disabled,
      onPress: press,
      onPressIn,
      onPressOut,
      // A hardware keyboard's focus, as the web's input's, with the input's target.
      onFocus:
        onFocus &&
        ((event: object) => onFocus(withTarget<FocusEvent<HTMLInputElement>>(event, target))),
      onBlur:
        onBlur &&
        ((event: object) => onBlur(withTarget<FocusEvent<HTMLInputElement>>(event, target))),
    },
    children
  )
}

/** A control: the platform's pressable with its role and state, on a phone. */
export const ControlRoot: ControlRootComponent = PhoneControlRoot as ControlRootComponent
