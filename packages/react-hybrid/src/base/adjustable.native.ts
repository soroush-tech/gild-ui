import type { AdjustableProps } from './adjustable.types'

const ACTIONS = [{ name: 'increment' }, { name: 'decrement' }]

/** An adjustable element of a phone: its role, its value and range, and the two actions of its screen reader. */
export const adjustableProps: AdjustableProps = ({
  value,
  min,
  max,
  text,
  increment,
  decrement,
  disabled,
  onChange,
}) => ({
  accessible: true,
  accessibilityRole: 'adjustable',
  'aria-disabled': disabled || undefined,
  'aria-valuemin': min,
  'aria-valuemax': max,
  'aria-valuenow': value,
  'aria-valuetext': text,
  accessibilityActions: disabled ? [] : ACTIONS,
  onAccessibilityAction: (event: { nativeEvent: { actionName: string } }) => {
    const next = event.nativeEvent.actionName === 'increment' ? increment : decrement
    if (next !== undefined) onChange(event, next)
  },
})
