import { act, createRef } from 'react'
import { fireEvent, screen } from '@testing-library/react'
import { darkTheme } from '@gild-ui/core/theme'
import { call, hostsOf } from '../../../react-native/vitest.react-native'
import { platform } from '../../test/platform'
import { renderThemed } from '../../test/render'
import { written } from '../../test/written'
import { StyleSheet } from '..'
import { scrollAreaThumbStyles, scrollAreaTrackStyles } from './ScrollArea.styles'
import { ScrollArea } from '.'

const { tight } = StyleSheet.create({ tight: { padding: 4 } })

/** What the web's engine has written; a phone writes no rule. */
const writtenOnWeb = () =>
  platform.select({ web: written, native: () => ({ rules: 0, elements: 0 }) })()

/** The classes of the element of a test id on the web; a phone has none. */
const classesOf = (testId: string) =>
  platform.select({ web: () => screen.getByTestId(testId).className, native: () => '' })()

// A box 100 high holding 800 of content, scrolled 40 down: a thumb of 24% (its least, 24px of 100), 40
// of the 700 it can scroll along the 76% left, from 4.34%: 4.5% to half a percent.
const down = { y: 40, content: { width: 200, height: 800 }, view: { width: 200, height: 100 } }
const across = { x: 70, content: { width: 1000, height: 100 }, view: { width: 200, height: 100 } }

const slots = (axis: string) => ({
  root: { 'data-testid': 'root' },
  track: { 'data-testid': `track-${axis}` },
  thumb: { 'data-testid': `thumb-${axis}` },
})

describe('ScrollArea', () => {
  it('scrolls its content in a frame: a div on the web, the platform scroll view on a phone', () => {
    renderThemed(
      <ScrollArea data-testid="area" slotProps={slots('y')} p={2} maxHeight="320px">
        Notes
      </ScrollArea>
    )
    expect(platform.hostName('area')).toBe(platform.select({ web: 'div', native: 'ScrollView' }))
    expect(platform.textOf('area')).toBe('Notes')
    expect(platform.painted('root')).toMatchObject({ padding: 16, maxHeight: 320 })
    expect(platform.hostProps('area')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { 'data-scroll-viewport': 'true' },
        native: { showsVerticalScrollIndicator: false },
      })
    )
  })

  it.each([
    ['y', { overflowY: 'auto', overflowX: 'hidden' }, { showsVerticalScrollIndicator: false }],
    ['x', { overflowX: 'auto', overflowY: 'hidden' }, { horizontal: true }],
  ] as const)('scrolls `axes="%s"`', (axes, web, native) => {
    renderThemed(
      <ScrollArea data-testid="area" axes={axes}>
        Notes
      </ScrollArea>
    )
    expect(
      platform.select({ web: platform.painted('area'), native: platform.hostProps('area') })
    ).toMatchObject(platform.select<Record<string, unknown>>({ web, native }))
  })

  it('takes its axes from `theme.components.ScrollArea.defaultProps`', () => {
    const theme = {
      ...darkTheme,
      components: { ScrollArea: { defaultProps: { axes: 'x' as const } } },
    }
    renderThemed(<ScrollArea data-testid="area">Notes</ScrollArea>, theme)
    expect(
      platform.select({ web: platform.painted('area'), native: platform.hostProps('area') })
    ).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { overflowX: 'auto' },
        native: { horizontal: true },
      })
    )
  })

  it('is a region named by `aria-label` or `aria-labelledby`, and none with no name', () => {
    renderThemed(
      <>
        <ScrollArea data-testid="named" aria-label="Messages" data-kind="list">
          Notes
        </ScrollArea>
        <ScrollArea data-testid="labelled" aria-labelledby="title">
          Notes
        </ScrollArea>
        <ScrollArea data-testid="plain">Notes</ScrollArea>
      </>
    )
    expect(platform.hostProps('named')).toMatchObject({ role: 'region', 'aria-label': 'Messages' })
    expect(platform.hostProps('named')['data-kind']).toBe(
      platform.select({ web: 'list', native: undefined })
    )
    expect(platform.hostProps('labelled').role).toBe('region')
    expect(platform.hostProps('plain').role).toBeUndefined()
  })

  it('gives its scrolling element to `viewportRef`', () => {
    const ref = createRef<unknown>()
    const elements: unknown[] = []
    renderThemed(
      <>
        <ScrollArea data-testid="area" viewportRef={ref as never}>
          Notes
        </ScrollArea>
        <ScrollArea
          viewportRef={(element) => {
            elements.push(element)
          }}
        >
          Notes
        </ScrollArea>
        <ScrollArea>Notes</ScrollArea>
      </>
    )
    platform.select({
      web: () => {
        expect((ref.current as HTMLElement).dataset.testid).toBe('area')
        expect(elements.some(Boolean)).toBe(true)
      },
      // The stand-in's scroll view holds no instance: the ref reaches it as the platform's would.
      native: () => {
        // The stand-in's scroll views hold no instance: each is given its node as the platform would.
        const node = { scrollTo: () => {} }
        for (const props of hostsOf('ScrollView').slice(-3))
          act(() => (props.ref as (node: unknown) => void)(node))
        expect(ref.current).toBe(node)
        expect(elements).toEqual([node])
      },
    })()
  })

  it('draws no bar while nothing overflows', () => {
    renderThemed(
      <ScrollArea data-testid="area" axes="both" slotProps={slots('y')}>
        Notes
      </ScrollArea>
    )
    platform.scroll('area', {
      content: { width: 100, height: 100 },
      view: { width: 100, height: 100 },
    })
    expect(document.querySelector('[data-testid="track-y"]')).toBeNull()
  })

  it('draws a thumb where the scroll is, shown while it scrolls', () => {
    vi.useFakeTimers()
    try {
      renderThemed(
        <ScrollArea data-testid="area" slotProps={slots('y')}>
          Notes
        </ScrollArea>
      )
      platform.scroll('area', down)
      expect(platform.painted('thumb-y')).toMatchObject({ top: '4.5%', height: '24%', opacity: 1 })
      act(() => vi.advanceTimersByTime(500))
      platform.scroll('area', down)
      act(() => vi.advanceTimersByTime(999))
      expect(platform.painted('thumb-y').opacity).toBe(1)
      act(() => vi.advanceTimersByTime(1))
      expect(platform.painted('thumb-y').opacity).toBe(0)
      expect(platform.hostProps('track-y')['aria-hidden']).toBe(
        platform.select<unknown>({ web: 'true', native: true })
      )
    } finally {
      vi.useRealTimers()
    }
  })

  it('moves its thumb through CSS variables on the web, writing no rule as the area scrolls', () => {
    renderThemed(
      <ScrollArea data-testid="area" slotProps={slots('y')}>
        Notes
      </ScrollArea>
    )
    platform.scroll('area', down)
    const before = writtenOnWeb()
    const thumbClasses = classesOf('thumb-y')
    for (let step = 1; step <= 20; step += 1) platform.scroll('area', { ...down, y: step * 30 })
    expect(writtenOnWeb()).toEqual(before)
    expect(classesOf('thumb-y')).toBe(thumbClasses)
    // 600 of the 700 it can scroll, along the 76% left: 65.14%, 65% to half a percent.
    expect(platform.painted('thumb-y')).toMatchObject({ top: '65%', height: '24%', opacity: 1 })
  })

  it('draws the bar along the bottom for a sideways scroll', () => {
    renderThemed(
      <ScrollArea data-testid="area" axes="x" slotProps={slots('x')}>
        Notes
      </ScrollArea>
    )
    platform.scroll('area', across)
    // 200 of 1000 in view: a thumb of 20%, 70 of the 800 it can scroll along the 80% left.
    expect(platform.painted('thumb-x')).toMatchObject({ insetInlineStart: '7%', width: '20%' })
  })

  it('draws both bars for `axes="both"`', () => {
    renderThemed(
      <ScrollArea data-testid="area" axes="both">
        Notes
      </ScrollArea>
    )
    const both = { ...down, x: 70, content: { width: 1000, height: 800 } }
    platform.scroll('area', both)
    // A phone's sideways scroll view is the one inside: it tells the sideways scroll.
    platform.select({
      web: () => {},
      native: () => {
        const inner = hostsOf('ScrollView').findLast((props) => props.horizontal === true)
        act(() => {
          call(inner as Record<string, unknown>, 'onScroll', {
            nativeEvent: {
              contentOffset: { x: 70, y: 0 },
              contentSize: { width: 1000, height: 800 },
              layoutMeasurement: { width: 200, height: 100 },
            },
          })
        })
      },
    })()
    // The tracks are the siblings of the scroll view, in the frame.
    const tracks = platform.select({
      web: '[data-scroll-track]',
      native: '[data-host][data-testid="area"] ~ [data-host]',
    })
    expect(document.querySelectorAll(tracks)).toHaveLength(2)
  })

  it('drags the thumb and pages on its track on the web; a phone takes no press on the bar', () => {
    renderThemed(
      <ScrollArea data-testid="area" slotProps={slots('y')}>
        Notes
      </ScrollArea>
    )
    platform.scroll('area', down)
    platform.select({
      web: () => {
        const track = screen.getByTestId('track-y')
        const viewport = screen.getByTestId('area')
        track.setPointerCapture = () => {}
        viewport.scrollBy = vi.fn()
        // On the thumb: a drag, which holds the thumb shown, until the pointer goes up.
        fireEvent.pointerDown(track, { button: 0, pointerId: 1 })
        expect(platform.painted('track-y').backgroundColor).toBe('rgba(56, 56, 56, 0.5)')
        fireEvent.pointerUp(track, { pointerId: 1 })
        expect(platform.painted('track-y').backgroundColor).toBe('rgba(0, 0, 0, 0)')
        // Off the thumb: a page toward the pointer.
        track.getBoundingClientRect = () =>
          ({ top: 0, left: 0, right: 10, bottom: 100, width: 10, height: 100 }) as DOMRect
        fireEvent.pointerDown(track, { button: 0, pointerId: 1, clientY: 90 })
        expect(viewport.scrollBy).toHaveBeenCalledWith({ top: 100 })
      },
      native: () => expect(platform.hostProps('track-y').onPointerDown).toBeUndefined(),
    })()
  })

  it('ends a drag when it goes', () => {
    const { unmount } = renderThemed(
      <ScrollArea data-testid="area" slotProps={slots('y')}>
        Notes
      </ScrollArea>
    )
    platform.scroll('area', down)
    platform.select({
      web: () => {
        const track = screen.getByTestId('track-y')
        track.setPointerCapture = () => {}
        fireEvent.pointerDown(track, { button: 0, pointerId: 1 })
      },
      native: () => {},
    })()
    unmount()
    expect(document.querySelector('[data-testid="track-y"]')).toBeNull()
  })

  it('draws a dragged track with a line on its inner edge, and a thumb across a sideways track', () => {
    const theme = darkTheme as never
    expect(scrollAreaTrackStyles({ theme, isDragging: true, axis: 'y' })).toMatchObject({
      backgroundColor: darkTheme.background.scrollbarTrack,
      web: { borderInlineStartColor: darkTheme.border.default },
    })
    expect(scrollAreaTrackStyles({ theme, isDragging: true, axis: 'x' })).toMatchObject({
      web: { borderTopColor: darkTheme.border.default },
    })
    expect(
      scrollAreaThumbStyles({ theme, isShown: true, axis: 'x', start: '0%', size: '50%' })
    ).toMatchObject({ insetInlineStart: '0%', width: '50%', opacity: 1 })
  })

  it('takes `style` after `slotProps.root` and the looks of `theme.components.ScrollArea`', () => {
    const theme = {
      ...darkTheme,
      components: {
        ScrollArea: { styleOverrides: { root: { opacity: 0.5 }, viewport: { opacity: 0.25 } } },
      },
    }
    renderThemed(
      <ScrollArea data-testid="area" slotProps={slots('y')} p={1} style={tight}>
        Notes
      </ScrollArea>,
      theme
    )
    expect(platform.painted('root')).toMatchObject({ padding: 4, opacity: 0.5 })
    expect(platform.painted('area').opacity).toBe(0.25)
  })
})
