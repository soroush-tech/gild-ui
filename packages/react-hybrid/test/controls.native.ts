import { isValidElement } from 'react'
import { hostsOf, painted } from '../../react-native/vitest.react-native'
import { drawing } from './drawing'
import type { ControlsTest } from './controls.types'

const testIdOf = (child: unknown) =>
  isValidElement(child) ? (child.props as Record<string, unknown>)['data-testid'] : undefined

export const controls: ControlsTest = {
  around: (testId) => {
    const props = hostsOf('View').findLast(({ children }) =>
      (Array.isArray(children) ? children : [children]).some((child) => testIdOf(child) === testId)
    )
    if (props === undefined) throw new Error(`No view holds the element "${testId}".`)
    return painted(props)
  },
  drawnColors: (testId) =>
    drawing(testId)
      .filter(({ name }) => name === 'svg')
      .map(({ props }) => String(props.color).toLowerCase()),
}
