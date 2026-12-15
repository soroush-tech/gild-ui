import { afterEach, describe, it, expect, vi } from 'vitest'
import {
  MIN_THUMB_PX,
  followThumb,
  getScrollForDrag,
  getScrollMetrics,
  getThumb,
  pressTrack,
  type TrackPointer,
} from './scrollThumb'

describe('getThumb', () => {
  it('is null while nothing overflows, or there is no view', () => {
    expect(getThumb({ offset: 0, content: 100, view: 100 })).toBeNull()
    expect(getThumb({ offset: 0, content: 50, view: 100 })).toBeNull()
    expect(getThumb({ offset: 0, content: 100, view: 0 })).toBeNull()
  })

  it('is the share in view, travelling the rest of the track as the box scrolls', () => {
    expect(getThumb({ offset: 0, content: 400, view: 100 })).toEqual({ start: 0, size: 25 })
    expect(getThumb({ offset: 300, content: 400, view: 100 })).toEqual({ start: 75, size: 25 })
    expect(getThumb({ offset: 150, content: 400, view: 100 })).toEqual({ start: 37.5, size: 25 })
  })

  it('is never under the least, and stays in its track past the ends', () => {
    const long = getThumb({ offset: 0, content: 100_000, view: 200 })
    expect(long?.size).toBeCloseTo((MIN_THUMB_PX / 200) * 100)
    expect(getThumb({ offset: -50, content: 400, view: 100 })?.start).toBe(0)
    expect(getThumb({ offset: 900, content: 400, view: 100 })?.start).toBe(75)
  })
})

describe('getScrollForDrag', () => {
  const metrics = { offset: 0, content: 400, view: 100 }

  it('maps the thumb travel onto the whole scroll range', () => {
    // The thumb travels 75px for a 300px range: 25px of drag is 100px of scroll.
    expect(getScrollForDrag(0, 25, metrics)).toBe(100)
    expect(getScrollForDrag(100, -25, metrics)).toBe(0)
  })

  it('stays inside the range', () => {
    expect(getScrollForDrag(0, 1000, metrics)).toBe(300)
    expect(getScrollForDrag(0, -1000, metrics)).toBe(0)
  })

  it('leaves the offset as it is where nothing overflows', () => {
    expect(getScrollForDrag(7, 30, { offset: 7, content: 100, view: 100 })).toBe(7)
  })
})

/** A box of `content` pixels with `view` of them in view on both axes, its track as long as the view. */
const sizedBox = (content: number, view: number) => {
  const box = document.createElement('div')
  for (const name of ['scrollHeight', 'scrollWidth']) {
    Object.defineProperty(box, name, { value: content })
  }
  for (const name of ['clientHeight', 'clientWidth']) {
    Object.defineProperty(box, name, { value: view })
  }
  box.scrollBy = vi.fn()
  return box
}

const sizedTrack = (view: number) => {
  const track = document.createElement('div')
  track.getBoundingClientRect = () =>
    ({ top: 0, left: 0, right: view, height: view, width: view }) as DOMRect
  track.setPointerCapture = vi.fn()
  return track
}

const press = (track: HTMLElement, at: Partial<TrackPointer>): TrackPointer => ({
  button: 0,
  pointerId: 1,
  clientX: 0,
  clientY: 0,
  currentTarget: track,
  preventDefault: vi.fn(),
  ...at,
})

const pointer = (type: string, at: { clientX?: number; clientY?: number }) =>
  Object.assign(new Event(type), { clientX: 0, clientY: 0, ...at })

describe('getScrollMetrics', () => {
  it('reads the box along each axis, from the start in both directions', () => {
    const box = sizedBox(400, 100)
    box.scrollTop = 30
    box.scrollLeft = -50
    expect(getScrollMetrics(box, 'y')).toEqual({ offset: 30, content: 400, view: 100 })
    expect(getScrollMetrics(box, 'x')).toEqual({ offset: 50, content: 400, view: 100 })
  })
})

describe('followThumb', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('measures the thumb now and on each scroll, until it is stopped', () => {
    const box = sizedBox(400, 100)
    const measure = vi.fn()
    const stop = followThumb(box, 'y', measure)
    expect(measure).toHaveBeenLastCalledWith({ start: 0, size: 25 })
    box.scrollTop = 300
    box.dispatchEvent(new Event('scroll'))
    expect(measure).toHaveBeenLastCalledWith({ start: 75, size: 25 })
    stop()
    box.dispatchEvent(new Event('scroll'))
    expect(measure).toHaveBeenCalledTimes(2)
  })

  it('measures again when the box or its content changes size, where it can watch them', () => {
    const watched: Element[] = []
    const disconnect = vi.fn()
    let resized = () => {}
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: () => void) {
          resized = callback
        }
        observe(element: Element) {
          watched.push(element)
        }
        disconnect = disconnect
      }
    )
    const box = sizedBox(400, 100)
    const child = box.appendChild(document.createElement('p'))
    const measure = vi.fn()
    const stop = followThumb(box, 'x', measure)
    expect(watched).toEqual([box, child])
    resized()
    expect(measure).toHaveBeenCalledTimes(2)
    stop()
    expect(disconnect).toHaveBeenCalled()
  })
})

describe('pressTrack', () => {
  const thumb = { start: 0, size: 25 }

  it('does nothing with no thumb, or with another button than the main one', () => {
    const box = sizedBox(400, 100)
    const track = sizedTrack(100)
    expect(pressTrack(press(track, {}), box, 'y', null, vi.fn())).toBeNull()
    const secondary = press(track, { button: 2, clientY: 80 })
    expect(pressTrack(secondary, box, 'y', thumb, vi.fn())).toBeNull()
    expect(secondary.preventDefault).not.toHaveBeenCalled()
    expect(box.scrollBy).not.toHaveBeenCalled()
  })

  it.each([
    ['y', { clientY: 80 }, { top: 100 }, { clientY: 0 }, { top: -100 }],
    ['x', { clientX: 80 }, { left: 100 }, { clientX: 0 }, { left: -100 }],
  ] as const)(
    'pages one view toward a press off the %s thumb',
    (axis, after, forward, before, back) => {
      const box = sizedBox(400, 100)
      const track = sizedTrack(100)
      const event = press(track, after)
      expect(pressTrack(event, box, axis, thumb, vi.fn())).toBeNull()
      expect(event.preventDefault).toHaveBeenCalled()
      expect(box.scrollBy).toHaveBeenLastCalledWith(forward)
      pressTrack(press(track, before), box, axis, { start: 50, size: 25 }, vi.fn())
      expect(box.scrollBy).toHaveBeenLastCalledWith(back)
    }
  )

  it.each([
    ['y', 'scrollTop', { clientY: 10 }, { clientY: 35 }],
    ['x', 'scrollLeft', { clientX: 10 }, { clientX: 35 }],
  ] as const)(
    'drags the %s thumb, the pointer captured, until it is let go',
    (axis, offset, down, moved) => {
      const box = sizedBox(400, 100)
      const track = sizedTrack(100)
      const onEnd = vi.fn()
      const end = pressTrack(press(track, down), box, axis, thumb, onEnd)
      expect(end).toBeTypeOf('function')
      expect(track.setPointerCapture).toHaveBeenCalledWith(1)
      // 25px of drag is 100px of scroll.
      track.dispatchEvent(pointer('pointermove', moved))
      expect(box[offset]).toBe(100)
      track.dispatchEvent(pointer('pointerup', moved))
      expect(onEnd).toHaveBeenCalledTimes(1)
      box[offset] = 0
      track.dispatchEvent(pointer('pointermove', moved))
      expect(box[offset]).toBe(0)
    }
  )

  it('ends a drag that is cancelled, or that its caller ends', () => {
    const box = sizedBox(400, 100)
    const track = sizedTrack(100)
    const onEnd = vi.fn()
    pressTrack(press(track, { clientY: 10 }), box, 'y', thumb, onEnd)
    track.dispatchEvent(pointer('pointercancel', {}))
    expect(onEnd).toHaveBeenCalledTimes(1)
    pressTrack(press(track, { clientY: 10 }), box, 'y', thumb, onEnd)?.()
    expect(onEnd).toHaveBeenCalledTimes(2)
  })

  it('counts from the right in a right-to-left page', () => {
    const page = document.body.appendChild(document.createElement('div'))
    page.dir = 'rtl'
    const box = page.appendChild(sizedBox(400, 100))
    const track = sizedTrack(100)
    // The thumb covers the first quarter, from the right: a press at the left is past it.
    pressTrack(press(track, { clientX: 20 }), box, 'x', thumb, vi.fn())
    expect(box.scrollBy).toHaveBeenLastCalledWith({ left: -100 })
    // Dragged toward the left, it scrolls toward the negative.
    pressTrack(press(track, { clientX: 90 }), box, 'x', thumb, vi.fn())
    track.dispatchEvent(pointer('pointermove', { clientX: 65 }))
    expect(box.scrollLeft).toBe(-100)
    page.remove()
  })
})
