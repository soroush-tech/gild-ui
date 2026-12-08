import { act, createRef, type ComponentType } from 'react'
import { call, hostsOf } from '../../../react-native/vitest.react-native'
import { platform } from '../../test/platform'
import { renderThemed } from '../../test/render'
import { styled } from '../style/styled'
import { BaseScrollView, BaseView, scrollIntoView, scrollTo } from '.'

// The scroll contract of `BaseScrollView`, as a component styles it, `scrollTo` and `scrollIntoView`.
const Scroller = styled(BaseScrollView)() as unknown as ComponentType<Record<string, unknown>>
const Box = styled(BaseView)() as unknown as ComponentType<Record<string, unknown>>

const metrics = {
  x: 30,
  y: 40,
  content: { width: 500, height: 800 },
  view: { width: 200, height: 100 },
}

describe('BaseScrollView', () => {
  it.each([
    ['y', { overflowX: 'hidden', overflowY: 'auto' }, { horizontal: undefined }],
    ['x', { overflowX: 'auto', overflowY: 'hidden' }, { horizontal: true }],
    ['both', { overflowX: 'auto', overflowY: 'auto' }, { showsVerticalScrollIndicator: true }],
  ] as const)('scrolls `axes="%s"`', (axes, web, native) => {
    renderThemed(<Scroller data-testid="scroller" axes={axes} />)
    expect(
      platform.select({ web: platform.painted('scroller'), native: platform.hostProps('scroller') })
    ).toMatchObject(platform.select<Record<string, unknown>>({ web, native }))
  })

  it('hides the platform scrollbar with `hidesScrollbar`', () => {
    renderThemed(
      <>
        <Scroller data-testid="hidden" hidesScrollbar />
        <Scroller data-testid="shown" />
      </>
    )
    expect(
      platform.select<unknown>({
        web: [...document.styleSheets]
          .flatMap((sheet) => [...sheet.cssRules].map((rule) => rule.cssText))
          .some((rule) => /scrollbar-width:\s*none/.test(rule)),
        native: [platform.hostProps('hidden'), platform.hostProps('shown')],
      })
    ).toEqual(
      platform.select<unknown>({
        web: true,
        native: [
          expect.objectContaining({
            showsVerticalScrollIndicator: false,
            showsHorizontalScrollIndicator: false,
          }),
          expect.objectContaining({
            showsVerticalScrollIndicator: true,
            showsHorizontalScrollIndicator: true,
          }),
        ],
      })
    )
  })

  it('tells its scroll, its layout and the size of what it holds', () => {
    const onScroll = vi.fn()
    const onLayout = vi.fn()
    const onContentSizeChange = vi.fn()
    renderThemed(
      <Scroller
        data-testid="scroller"
        onScroll={onScroll}
        onLayout={onLayout}
        onContentSizeChange={onContentSizeChange}
      />
    )
    platform.scroll('scroller', metrics)
    expect(onScroll).toHaveBeenLastCalledWith({
      nativeEvent: {
        contentOffset: { x: 30, y: 40 },
        contentSize: { width: 500, height: 800 },
        layoutMeasurement: { width: 200, height: 100 },
      },
    })
    expect(onLayout).toHaveBeenLastCalledWith({
      nativeEvent: { layout: { x: 0, y: 0, width: 200, height: 100 } },
    })
    expect(onContentSizeChange).toHaveBeenLastCalledWith(500, 800)
    // The same size is not told again.
    const told = onContentSizeChange.mock.calls.length
    platform.scroll('scroller', metrics)
    expect(onContentSizeChange).toHaveBeenCalledTimes(
      platform.select({ web: told, native: told + 1 })
    )
  })

  it('scrolls with no handler of its own', () => {
    renderThemed(<Scroller data-testid="scroller" />)
    platform.scroll('scroller', metrics)
    expect(platform.hostName('scroller')).toBe(
      platform.select({ web: 'div', native: 'ScrollView' })
    )
  })

  it('scrolls `both` ways, a sideways view inside a downward one on a phone, told as one', () => {
    const onScroll = vi.fn()
    const onContentSizeChange = vi.fn()
    renderThemed(
      <Scroller
        data-testid="scroller"
        axes="both"
        hidesScrollbar
        onScroll={onScroll}
        onContentSizeChange={onContentSizeChange}
      />
    )
    platform.select({
      web: () => platform.scroll('scroller', metrics),
      native: () => {
        const [outer, inner] = hostsOf('ScrollView').slice(-2)
        expect(inner).toMatchObject({ horizontal: true, showsHorizontalScrollIndicator: false })
        expect(outer.showsVerticalScrollIndicator).toBe(false)
        act(() => {
          call(inner, 'onContentSizeChange', 500, 30)
          call(outer, 'onContentSizeChange', 200, 800)
          call(inner, 'onScroll', {
            nativeEvent: {
              contentOffset: { x: 30, y: 0 },
              contentSize: { width: 500, height: 30 },
              layoutMeasurement: { width: 200, height: 30 },
            },
          })
          call(outer, 'onScroll', {
            nativeEvent: {
              contentOffset: { x: 0, y: 40 },
              contentSize: { width: 200, height: 800 },
              layoutMeasurement: { width: 200, height: 100 },
            },
          })
        })
      },
    })()
    expect(onScroll).toHaveBeenLastCalledWith({
      nativeEvent: {
        contentOffset: { x: 30, y: 40 },
        contentSize: { width: 500, height: 800 },
        layoutMeasurement: { width: 200, height: 100 },
      },
    })
    expect(onContentSizeChange).toHaveBeenLastCalledWith(500, 800)
  })

  it('scrolls `both` ways with no handler of its own', () => {
    renderThemed(<Scroller data-testid="scroller" axes="both" />)
    platform.select({
      web: () => platform.scroll('scroller', metrics),
      native: () => {
        const [outer, inner] = hostsOf('ScrollView').slice(-2)
        const event = {
          nativeEvent: {
            contentOffset: { x: 1, y: 1 },
            contentSize: metrics.content,
            layoutMeasurement: metrics.view,
          },
        }
        act(() => {
          call(inner, 'onContentSizeChange', 500, 30)
          call(outer, 'onContentSizeChange', 200, 800)
          call(inner, 'onScroll', event)
          call(outer, 'onScroll', event)
        })
      },
    })()
    expect(platform.hostName('scroller')).toBe(
      platform.select({ web: 'div', native: 'ScrollView' })
    )
  })

  it('gives its element to a ref, which `scrollTo` scrolls', () => {
    const ref = createRef<unknown>()
    const scrolled = vi.fn()
    renderThemed(<Scroller data-testid="scroller" ref={ref} />)
    platform.select({
      web: () => {
        scrollTo(ref.current, { y: 50 })
        scrollTo(ref.current, { x: 20, animated: true })
        const box = ref.current as HTMLElement
        expect([box.scrollTop, box.scrollLeft]).toEqual([50, 20])
      },
      // The stand-in's scroll view holds no instance: the platform's is given to `scrollTo`.
      native: () => {
        scrollTo({ scrollTo: scrolled }, { y: 50 })
        scrollTo({ scrollTo: scrolled }, { x: 20, animated: true })
        expect(scrolled.mock.calls).toEqual([
          [{ x: undefined, y: 50, animated: false }],
          [{ x: 20, y: undefined, animated: true }],
        ])
      },
    })()
  })

  it('scrolls from the start edge right to left on the web, where the offset runs negative', () => {
    const ref = createRef<unknown>()
    const elements: unknown[] = []
    renderThemed(
      <Box dir="rtl">
        <Scroller data-testid="scroller" ref={ref} />
        <Scroller ref={(element: unknown) => elements.push(element)} />
      </Box>
    )
    platform.select({
      web: () => {
        scrollTo(ref.current, { x: 20 })
        expect((ref.current as HTMLElement).scrollLeft).toBe(-20)
        expect(elements.some(Boolean)).toBe(true)
      },
      native: () => expect(platform.hostName('scroller')).toBe('ScrollView'),
    })()
  })

  it("lets a press through while a phone's keyboard is up, when told; the web's box takes no such prop", () => {
    renderThemed(<Scroller data-testid="scroller" keyboardShouldPersistTaps="handled" />)
    expect(platform.hostProps('scroller').keyboardShouldPersistTaps).toBe(
      platform.select({ web: undefined, native: 'handled' })
    )
  })
})

describe('scrollIntoView', () => {
  it('brings an element into view the nearest way on the web, and does nothing on a phone', () => {
    const scrolled = vi.fn()
    scrollIntoView({ scrollIntoView: scrolled })
    // A document without layout (jsdom) has no such scroll: nothing is done.
    scrollIntoView({})
    expect(scrolled.mock.calls).toEqual(
      platform.select({ web: [[{ block: 'nearest' }]], native: [] })
    )
  })
})
