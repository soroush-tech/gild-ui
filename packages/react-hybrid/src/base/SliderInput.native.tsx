import { createElement } from 'react'
import { View, type ViewProps } from 'react-native'
import type { SliderInputComponent, SliderInputProps } from './SliderInput.types'

const ACTIONS = [{ name: 'increment' }, { name: 'decrement' }]

/**
 * A thumb of a slider on a phone: a view over the thumb that the screen reader adjusts (its role
 * `adjustable`), named and valued by the `aria-*` it is given, whose increment and decrement are the
 * web's `ArrowUp` and `ArrowDown` (`onKey`), none while disabled. The web input's own attributes (its
 * name, its step, its keys) are not read; with no `aria-label`, it is named by `accessibilityLabel`.
 */
export const SliderInput: SliderInputComponent = ({
  index,
  onKey,
  id,
  disabled,
  style,
  'data-testid': testID,
  'aria-label': label,
  accessibilityLabel,
  'aria-labelledby': labelledBy,
  'aria-valuemin': valueMin,
  'aria-valuemax': valueMax,
  'aria-valuenow': valueNow,
  'aria-valuetext': valueText,
}: SliderInputProps & { 'data-testid'?: string }) =>
  createElement(View, {
    style: style as ViewProps['style'],
    testID,
    nativeID: id,
    accessible: true,
    accessibilityRole: 'adjustable',
    'aria-label': label ?? accessibilityLabel,
    'aria-labelledby': labelledBy,
    'aria-disabled': disabled,
    'aria-valuemin': valueMin,
    'aria-valuemax': valueMax,
    'aria-valuenow': valueNow,
    'aria-valuetext': valueText,
    accessibilityActions: disabled ? [] : ACTIONS,
    onAccessibilityAction: ({ nativeEvent }: { nativeEvent: { actionName: string } }) =>
      onKey(index, nativeEvent.actionName === 'increment' ? 'ArrowUp' : 'ArrowDown', false, {
        nativeEvent,
      }),
  })
