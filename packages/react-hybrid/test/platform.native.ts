import { act } from '@testing-library/react'
import { isValidElement } from 'react'
import { renderToString } from 'react-dom/server'
import {
  AccessibilityInfo,
  call,
  Dimensions,
  finger,
  hostProps,
  Linking,
  hostsOf,
  painted,
} from '#react-native-stand-in'
import type { PlatformTest } from './platform.types'

// The size of the stand-in's window, which a test that resizes it gives back.
const startingWindow = Dimensions.get()

/** Each handler the stand-in was given for the system's event `name`, as the platform calls them. */
const handlersOf = (subscribe: { mock: { calls: unknown[][] } }, name: string) =>
  subscribe.mock.calls
    .filter(([event]) => event === name)
    .map(([, handler]) => handler as (...args: unknown[]) => void)

/** A press event as a phone's is: `preventDefault()` keeps a link from opening, and says so. */
const pressEvent = () => {
  let isPrevented = false
  return {
    nativeEvent: { locationX: 0, locationY: 0, pageX: 0, pageY: 0 },
    preventDefault: () => {
      isPrevented = true
    },
    isDefaultPrevented: () => isPrevented,
  }
}

/** Calls the handler `name` of a host, when it has one. */
const callIfAny = (testId: string, name: string, ...args: unknown[]) => {
  if (typeof hostProps(testId)[name] === 'function') call(testId, name, ...args)
}

/** The host the stand-in rendered for a test id: its element, which names it. */
const hostOf = (testId: string) => {
  const element = document.querySelector<HTMLElement>(`[data-host][data-testid="${testId}"]`)
  if (element === null) throw new Error(`No host rendered with the testID "${testId}".`)
  return element
}

/** A colour as lower-case hex, as the web's run reports one; any other value as it is. */
const drawn = (value: unknown) => (typeof value === 'string' ? value.toLowerCase() : value)

/** `text` split at each `separator` that is not inside parentheses. */
const splitOutside = (text: string, separator: string) => {
  const parts: string[] = []
  let depth = 0
  let part = ''
  for (const char of text) {
    if (char === '(') depth += 1
    if (char === ')') depth -= 1
    if (char === separator && depth === 0) {
      parts.push(part)
      part = ''
    } else part += char
  }
  return [...parts, part].map((each) => each.trim()).filter(Boolean)
}

const EASING_WORDS = new Set(['ease', 'linear', 'ease-in', 'ease-out', 'ease-in-out'])

/**
 * The longhands a `transition` shorthand stands for, as the phone's motion driver reads it (the stand-in
 * driver of these tests leaves it as written): each item's property, duration and easing, joined.
 */
const transitionLonghands = (text: string) => {
  const items = splitOutside(text, ',').map((item) => {
    const words = splitOutside(item, ' ')
    const times = words.filter((word) => /^-?[\d.]+m?s$/.test(word))
    const easing = words.find((word) => EASING_WORDS.has(word) || word.includes('('))
    const property = words.find((word) => !times.includes(word) && word !== easing)
    return { property: property ?? 'all', duration: times[0] ?? '0s', easing: easing ?? 'ease' }
  })
  const join = (key: 'property' | 'duration' | 'easing') =>
    items.map((item) => item[key]).join(', ')
  return {
    transitionProperty: join('property'),
    transitionDuration: join('duration'),
    transitionTimingFunction: join('easing'),
  }
}

/** A style as drawn, its colours as the web's run reports them, a transition with its longhands. */
const drawnStyle = (style: Record<string, unknown>) => {
  const { transition } = style
  const motion = typeof transition === 'string' ? transitionLonghands(transition) : {}
  return Object.fromEntries(
    Object.entries({ ...style, ...motion }).map(([name, value]) => [name, drawn(value)])
  )
}

export const platform: PlatformTest = {
  platform: 'native',
  select: (choices) => choices.native,
  hostName: (testId) => hostOf(testId).dataset.host ?? '',
  hostProps: (testId) => hostProps(testId),
  painted: (testId) => drawnStyle(painted(testId)),
  pressArea: (testId, width, height) => {
    const { hitSlop } = hostProps(testId)
    const side = (name: 'top' | 'bottom' | 'left' | 'right') =>
      typeof hitSlop === 'object' && hitSlop !== null && name in hitSlop
        ? Number(Reflect.get(hitSlop, name))
        : 0
    return {
      width: width + side('left') + side('right'),
      height: height + side('top') + side('bottom'),
    }
  },
  textOf: (testId) => hostOf(testId).textContent ?? '',
  press: (testId) => {
    act(() => {
      finger.down(testId)
      call(testId, 'onPress', pressEvent())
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
  layout: (testId, { x = 0, y = 0, ...size }) => {
    act(() => {
      call(testId, 'onLayout', { nativeEvent: { layout: { x, y, ...size } } })
    })
  },
  renderToString,
  blur: (testId) => {
    act(() => {
      callIfAny(testId, 'onBlur', { nativeEvent: {} })
    })
  },
  keyDown: (testId, key) => {
    act(() => {
      callIfAny(testId, 'onKeyPress', { nativeEvent: { key } })
    })
  },
  submitEditing: (testId) => {
    act(() => {
      callIfAny(testId, 'onSubmitEditing', { nativeEvent: { text: '' } })
    })
  },
  screenReaderAction: (testId, actionName) => {
    act(() => {
      call(testId, 'onAccessibilityAction', { nativeEvent: { actionName } })
    })
  },
  wheel: () => {},
  pressIn: (testId) => {
    act(() => {
      finger.down(testId)
      callIfAny(testId, 'onPressIn', pressEvent())
    })
  },
  pressOut: (testId) => {
    act(() => {
      finger.up(testId)
      callIfAny(testId, 'onPressOut', pressEvent())
    })
  },
  focus: (testId) => {
    act(() => callIfAny(testId, 'onFocus', { nativeEvent: {} }))
  },
  key: (testId, key) => {
    act(() => {
      callIfAny(testId, 'onKeyDown', { key, nativeEvent: { key } })
      callIfAny(testId, 'onKeyUp', { key, nativeEvent: { key } })
    })
  },
  opened: () => {
    const addresses = (Linking.openURL.mock.calls as unknown[][]).map(([address]) =>
      String(address)
    )
    Linking.openURL.mockClear()
    return addresses
  },
  scroll: (testId, { x = 0, y = 0, content, view }) => {
    act(() => {
      callIfAny(testId, 'onLayout', { nativeEvent: { layout: { x: 0, y: 0, ...view } } })
      callIfAny(testId, 'onContentSizeChange', content.width, content.height)
      callIfAny(testId, 'onScroll', {
        nativeEvent: { contentOffset: { x, y }, contentSize: content, layoutMeasurement: view },
      })
    })
  },
  resizeWindow: (size = startingWindow) => {
    act(() => {
      Dimensions.get.mockImplementation(() => ({ ...startingWindow, ...size }))
      for (const handler of handlersOf(Dimensions.addEventListener, 'change')) handler()
    })
  },
  reduceMotion: (isReduced) => {
    act(() => {
      AccessibilityInfo.isReduceMotionEnabled.mockImplementation(() => Promise.resolve(isReduced))
      for (const handler of handlersOf(AccessibilityInfo.addEventListener, 'reduceMotionChanged'))
        handler(isReduced)
    })
  },
  screenReaderFocus: () => {
    const { mock } = AccessibilityInfo.sendAccessibilityEvent
    const nodes = mock.calls.filter(([, event]) => event === 'focus').map(([node]) => node)
    AccessibilityInfo.sendAccessibilityEvent.mockClear()
    return nodes
  },
  layersOf: () => [],
  mover: (testId) => {
    const props = hostsOf('View').findLast(
      ({ children }) =>
        isValidElement(children) &&
        (children.props as Record<string, unknown>)['data-testid'] === testId
    )
    if (props === undefined) throw new Error(`No view moves the element "${testId}".`)
    const ref = props.ref as { current: unknown }
    ref.current ??= { view: testId }
    return { props, painted: drawnStyle(painted(props)), node: ref.current }
  },
}
