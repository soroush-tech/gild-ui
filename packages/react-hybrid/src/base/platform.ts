import { isPropValid } from '@umber-style/is-prop-valid/react'
import { hostKindOf } from './bases'
import type { PlatformOptions } from './types'

// The props a base element of the web takes besides the attributes of its tag: the component's `as`
// (which the base's tag takes, so it never replaces the base) and what the base reads itself.
const BASE_PROPS = new Set(['as', 'onLayout', 'lines', 'horizontal', 'fit'])
const anyProp = () => true

/**
 * How `styled` styles a target on the web: a base element takes the attributes of React and its own
 * props, a tag the attributes of React, and a component every prop its filter lets through (`as`
 * included, which the engine then gives the component). Nothing is mapped.
 */
export const platformOptions: PlatformOptions = (target) => {
  if (hostKindOf(target))
    return { target, isAttribute: (prop) => BASE_PROPS.has(prop) || isPropValid(prop) }
  return { target, isAttribute: typeof target === 'string' ? isPropValid : anyProp }
}
