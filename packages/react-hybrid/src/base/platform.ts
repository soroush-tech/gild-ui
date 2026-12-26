import { isPropValid } from '@umber-style/is-prop-valid/react'
import { hostKindOf } from './bases'
import type { HybridHost } from '@gild-ui/shared/hybrid/hosts'
import type { SharedAnyStyleInput, SharedStyleObject, StyleTheme } from '../engine/styleEngine'
import type { PlatformOptions, ScrollViewAxes } from './types'

// The props each base element of the web takes besides the attributes of its tag: the component's `as`
// (which the base's tag takes, so it never replaces the base) and what the base reads itself. A base
// renders its element as it is, so nothing else may reach it.
const LAYOUT = ['as', 'onLayout']
const BASE_PROPS: Record<HybridHost, ReadonlySet<string>> = {
  view: new Set(LAYOUT),
  text: new Set([...LAYOUT, 'lines']),
  image: new Set(['as', 'fit']),
  // The press of `BasePressable`.
  pressable: new Set(['as', 'focusable', 'onPressIn', 'onPressOut']),
  // The scroll of `BaseScrollView`.
  scrollView: new Set([...LAYOUT, 'horizontal', 'axes', 'hidesScrollbar', 'onContentSizeChange']),
  // A text field's: the element in its place, growing with its text, and its width in characters.
  textInput: new Set(['as', 'host', 'autoResize', 'minRows', 'maxRows', 'inputSize']),
}
const anyProp = () => true

/** What `lines` draws: one line with an ellipsis, or a clamp of several. */
const clamp = ({ lines }: { lines?: number }): SharedStyleObject | null => {
  if (lines === undefined) return null
  if (lines === 1)
    return { web: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }
  // A clamp of lines works in every browser only on the prefixed box.
  return {
    web: {
      overflow: 'hidden',
      display: '-webkit-box',
      WebkitBoxOrient: 'vertical',
      WebkitLineClamp: lines,
    },
  }
}

/** The overflow of each way a scroll view scrolls, and the platform's scrollbar hidden on request. */
const scrolls = ({
  horizontal,
  axes = horizontal ? 'x' : 'y',
  hidesScrollbar,
}: {
  horizontal?: boolean
  axes?: ScrollViewAxes
  hidesScrollbar?: boolean
}): SharedStyleObject => ({
  web: {
    overflowX: axes === 'y' ? 'hidden' : 'auto',
    overflowY: axes === 'x' ? 'hidden' : 'auto',
    ...(hidesScrollbar && { scrollbarWidth: 'none', '&::-webkit-scrollbar': { display: 'none' } }),
  },
})

// The styles of a base element of the web, which renders its element unstyled: a class of the engine
// that a styled element is given is written again, among the overrides, so `styled` writes these first,
// in the component's own rule.
const OWN_STYLES: Partial<Record<HybridHost, readonly SharedAnyStyleInput<StyleTheme>[]>> = {
  text: [clamp],
  scrollView: [scrolls],
}

/**
 * How `styled` styles a target on the web: a base element takes the attributes of React and its own
 * props, and its own styles first; a tag the attributes of React, and a component every prop its filter
 * lets through (`as` included, which the engine then gives the component). Nothing is mapped.
 */
export const platformOptions: PlatformOptions = (target) => {
  const kind = hostKindOf(target)
  if (kind)
    return {
      target,
      isAttribute: (prop) => BASE_PROPS[kind].has(prop) || isPropValid(prop),
      styles: OWN_STYLES[kind],
    }
  return { target, isAttribute: typeof target === 'string' ? isPropValid : anyProp }
}
