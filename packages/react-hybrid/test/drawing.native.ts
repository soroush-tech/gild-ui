import { propsOfDrawing } from './svg'
import type { Drawing } from './drawing.types'

/** A phone's drawing: the drawing library's elements in the host of the test id, with the props they were given. */
export const drawing: Drawing = (testId) => {
  const root = document.querySelector(`[data-host][data-testid="${testId}"]`)
  if (root === null) throw new Error(`No host rendered with the testID "${testId}".`)
  return [...root.querySelectorAll('[data-drawing]')].map((element) => {
    const { children: _children, ...props } = propsOfDrawing(element)
    return { name: (element.getAttribute('data-drawing') ?? '').toLowerCase(), props }
  })
}
