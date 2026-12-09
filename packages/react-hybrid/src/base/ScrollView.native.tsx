import { useRef, type ComponentType, type ReactNode } from 'react'
import { ScrollView } from 'react-native'
import type { Base, BaseScrollViewProps, ScrollEvent, ScrollSize } from './types'

type Props = BaseScrollViewProps & { ref?: unknown; children?: ReactNode }

/** What a scroll view of one way reports of its scroll. */
interface Metrics {
  offset: { x: number; y: number }
  content: ScrollSize
  view: ScrollSize
}

const NO_SIZE: ScrollSize = { width: 0, height: 0 }

/** The platform's scroll view, which takes the props of a phone this file gives it. */
const Scroll = ScrollView as unknown as ComponentType<Record<string, unknown>>

/**
 * A box that scrolls `both` ways on a phone, which scrolls one way at a time: a downward scroll view
 * around a sideways one. Their scrolls are told as one, the offset and the size of each from the scroll
 * view that runs that way.
 */
function BothWays({
  onScroll,
  onContentSizeChange,
  showsScrollbar,
  children,
  ...props
}: Omit<Props, 'axes' | 'horizontal' | 'hidesScrollbar'> & { showsScrollbar: boolean }) {
  const metrics = useRef<Metrics>({ offset: { x: 0, y: 0 }, content: NO_SIZE, view: NO_SIZE })
  const tell = (next: (current: Metrics) => Metrics) => {
    metrics.current = next(metrics.current)
    const { offset, content, view } = metrics.current
    onScroll?.({
      nativeEvent: { contentOffset: offset, contentSize: content, layoutMeasurement: view },
    })
  }
  return (
    <Scroll
      {...props}
      showsVerticalScrollIndicator={showsScrollbar}
      onScroll={({ nativeEvent }: ScrollEvent) =>
        tell(({ offset, content, view }) => ({
          offset: { ...offset, y: nativeEvent.contentOffset.y },
          content: { ...content, height: nativeEvent.contentSize.height },
          view: { ...view, height: nativeEvent.layoutMeasurement.height },
        }))
      }
      onContentSizeChange={(_width: number, height: number) =>
        onContentSizeChange?.(metrics.current.content.width, height)
      }
    >
      <Scroll
        horizontal
        nestedScrollEnabled
        showsHorizontalScrollIndicator={showsScrollbar}
        onScroll={({ nativeEvent }: ScrollEvent) =>
          tell(({ offset, content, view }) => ({
            offset: { ...offset, x: nativeEvent.contentOffset.x },
            content: { ...content, width: nativeEvent.contentSize.width },
            view: { ...view, width: nativeEvent.layoutMeasurement.width },
          }))
        }
        onContentSizeChange={(width: number, height: number) => {
          metrics.current = { ...metrics.current, content: { ...metrics.current.content, width } }
          onContentSizeChange?.(width, height)
        }}
      >
        {children}
      </Scroll>
    </Scroll>
  )
}

/**
 * A box that scrolls what overflows it, on a phone: the platform's scroll view, down (`axes="y"`, the
 * default) or sideways (`"x"`, or `horizontal`), or a downward one around a sideways one for `both`.
 * `hidesScrollbar` turns its scroll indicators off; the platform calls `onScroll`, `onLayout` and
 * `onContentSizeChange` itself.
 */
function PhoneScrollView({
  horizontal,
  axes = horizontal ? 'x' : 'y',
  hidesScrollbar = false,
  ...props
}: Props) {
  if (axes === 'both') return <BothWays {...props} showsScrollbar={!hidesScrollbar} />
  return (
    <Scroll
      {...props}
      horizontal={axes === 'x' || undefined}
      showsVerticalScrollIndicator={!hidesScrollbar}
      showsHorizontalScrollIndicator={!hidesScrollbar}
    />
  )
}

/** A box that scrolls what overflows it: the platform's scroll view. */
export const BaseScrollView = PhoneScrollView as unknown as Base<BaseScrollViewProps>
