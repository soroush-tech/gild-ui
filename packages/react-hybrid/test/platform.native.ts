import { act } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { call, finger, hostProps, painted } from '../../react-native/vitest.react-native'
import type { PlatformTest } from './platform.types'

/** The host the stand-in rendered for a test id: its element, which names it. */
const hostOf = (testId: string) => {
  const element = document.querySelector(`[data-host][data-testid="${testId}"]`)
  if (element === null) throw new Error(`No host rendered with the testID "${testId}".`)
  return element
}

/** A colour as lower-case hex, as the web's run reports one; any other value as it is. */
const drawn = (value: unknown) => (typeof value === 'string' ? value.toLowerCase() : value)

export const platform: PlatformTest = {
  platform: 'native',
  select: (choices) => choices.native,
  hostName: (testId) => hostOf(testId).getAttribute('data-host') ?? '',
  hostProps: (testId) => hostProps(testId),
  painted: (testId) =>
    Object.fromEntries(
      Object.entries(painted(testId)).map(([name, value]) => [name, drawn(value)])
    ),
  textOf: (testId) => hostOf(testId).textContent ?? '',
  press: (testId) => {
    act(() => {
      finger.down(testId)
      call(testId, 'onPress', { nativeEvent: {} })
      finger.up(testId)
    })
  },
  type: (testId, text) => {
    const { onChangeText, onChange } = hostProps(testId)
    act(() => {
      if (typeof onChangeText === 'function') onChangeText(text)
      if (typeof onChange === 'function') onChange({ nativeEvent: { text } })
    })
  },
  layout: (testId, size) => {
    act(() => {
      call(testId, 'onLayout', { nativeEvent: { layout: { x: 0, y: 0, ...size } } })
    })
  },
  renderToString,
}
