import { act } from '@testing-library/react'
import { call, hostProps, hostsOf, painted } from '../../react-native/vitest.react-native'
import { pressBack, setRtl } from './phoneSystem'
import type { OverlayTest, Rect } from './overlay.types'

type Ref = ((node: unknown) => void) | { current: unknown } | undefined

/** A view a phone measures at `rect` in the window. */
const measured = ({ left, top, width, height }: Rect) => ({
  measureInWindow: (callback: (x: number, y: number, w: number, h: number) => void) =>
    callback(left, top, width, height),
})

/** Gives a ref of any kind the node. */
const give = (ref: Ref, node: unknown) => {
  if (typeof ref === 'function') ref(node)
  else if (ref) ref.current = node
}

const layoutEvent = (width: number, height: number) => ({
  nativeEvent: { layout: { x: 0, y: 0, width, height } },
})

/** The layer a surface is placed in: the view that is never collapsed away, to be measured; the last one. */
const isLayer = (props: Record<string, unknown>) =>
  props.collapsable === false && typeof props.onLayout === 'function'

/** The surface placed last: the first view laid out in the last layer. */
const lastSurface = () => {
  const views = hostsOf('View')
  return views
    .slice(views.findLastIndex(isLayer) + 1)
    .find((props) => typeof props.onLayout === 'function')!
}

/** The style a surface was placed by. */
const placedBy = (props: Record<string, unknown> | string) => {
  const { top, left, transformOrigin } = painted(props) as Record<string, never>
  return {
    ...(top !== undefined && { top }),
    ...(left !== undefined && { left }),
    ...(transformOrigin !== undefined && { transformOrigin }),
  }
}

/** The layer is at `layer` in the window, and the surface `surface` big. */
const layOutSurface = (
  surfaceProps: Record<string, unknown> | string,
  { surface, layer }: { surface: { width: number; height: number }; layer: Rect }
) => {
  act(() => {
    const view = hostsOf('View').findLast(isLayer)!
    give(view.ref as Ref, measured(layer))
    call(view, 'onLayout', layoutEvent(layer.width, layer.height))
    call(surfaceProps, 'onLayout', layoutEvent(surface.width, surface.height))
  })
}

export const overlay: OverlayTest = {
  anchorAt: measured,
  placeHost: (testId, rect) => {
    act(() => give(hostProps(testId).ref as Ref, measured(rect)))
  },
  layOut: layOutSurface,
  layOutAround: (_testId, sizes) => layOutSurface(lastSurface(), sizes),
  placedAround: () => placedBy(lastSurface()),
  placedAt: placedBy,
  escape: () => {
    act(() => {
      const isModalShown = document.querySelector('[data-host="Modal"]') !== null
      if (isModalShown) call(hostsOf('Modal').at(-1)!, 'onRequestClose')
      else pressBack()
    })
  },
  accessibilityEscape: (testId) => {
    act(() => {
      call(testId, 'onAccessibilityEscape')
    })
  },
  setRtl: () => setRtl(true),
  setLtr: () => setRtl(false),
  hover: (testId) => act(() => call(testId, 'onHoverIn', { nativeEvent: {} })),
  unhover: (testId) => act(() => call(testId, 'onHoverOut', { nativeEvent: {} })),
  hold: (testId) => act(() => call(testId, 'onLongPress', { nativeEvent: {} })),
  holdEnd: (testId) => act(() => call(testId, 'onPressOut', { nativeEvent: {} })),
  pressBackdrop: () => {
    const backdrop = hostsOf('Pressable').findLast((props) => props['aria-hidden'] === true)!
    act(() => {
      call(backdrop, 'onPress', { nativeEvent: {} })
    })
  },
  pressOutside: () => {},
  contextPress: (testId, { top, left }) =>
    act(() => call(testId, 'onLongPress', { nativeEvent: { pageX: left, pageY: top } })),
}
