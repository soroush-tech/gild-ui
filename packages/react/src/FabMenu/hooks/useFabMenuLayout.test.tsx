import { describe, it, expect, vi, afterEach } from 'vitest'
import { renderHook } from '@testing-library/react'
import { ThemeProvider } from '#src/theme/ThemeProvider'
import type { FabMenuAlign } from '@gild-ui/react-core/FabMenu/FabMenu/FabMenu.types'
import { useFabMenuLayout } from './useFabMenuLayout'

// jsdom lays nothing out: the trigger is measured by hand, 40 wide, in a window 1600 by 900, in a
// page of the direction asked for.
const layOut = (left: number, dir: 'ltr' | 'rtl' = 'ltr') => {
  const page = document.createElement('div')
  page.dir = dir
  const list = document.createElement('div')
  const trigger = document.createElement('button')
  trigger.getBoundingClientRect = () =>
    ({ left, right: left + 40, top: 800, bottom: 840, width: 40, height: 40 }) as DOMRect
  page.append(list, trigger)
  document.body.append(page)
  vi.stubGlobal('innerWidth', 1600)
  vi.stubGlobal('innerHeight', 900)
  return { listRef: { current: list }, triggerRef: { current: trigger } }
}

const measure = (left: number, align?: FabMenuAlign, dir: 'ltr' | 'rtl' = 'ltr') =>
  renderHook(
    () =>
      useFabMenuLayout({
        isOpen: true,
        direction: 'up',
        align,
        itemCount: 2,
        ...layOut(left, dir),
      }),
    { wrapper: ThemeProvider }
  ).result.current

afterEach(() => {
  vi.unstubAllGlobals()
  document.body.replaceChildren()
})

describe('useFabMenuLayout', () => {
  describe('a column with no align asked for', () => {
    it('lines up with the left edge of a trigger in the left half, its pills going right', () => {
      expect(measure(100).align).toBe('start')
      expect(measure(100, undefined, 'rtl').align).toBe('end')
    })

    it('lines up with the right edge of a trigger in the right half, its pills going left', () => {
      expect(measure(1500).align).toBe('end')
      expect(measure(1500, undefined, 'rtl').align).toBe('start')
    })

    it('keeps the end edge where the rooms are equal', () => {
      expect(measure(780).align).toBe('end')
      expect(measure(780, undefined, 'rtl').align).toBe('end')
    })

    it('is as wide at most as the room on the side it goes toward', () => {
      // From the trigger's left edge to the window's right, less the margin: 1600 - 100 - 16.
      expect(measure(100).maxWidth).toBe(1484)
    })
  })

  it('keeps an align asked for, wherever the trigger is', () => {
    expect(measure(100, 'end').align).toBe('end')
    expect(measure(1500, 'start').align).toBe('start')
    expect(measure(100, 'end', 'rtl').align).toBe('end')
  })

  it('is the end edge while closed, when no align is asked for, and the one asked for', () => {
    const refs = layOut(100)
    const closed = (align?: FabMenuAlign) =>
      renderHook(
        () => useFabMenuLayout({ isOpen: false, direction: 'up', align, itemCount: 2, ...refs }),
        { wrapper: ThemeProvider }
      ).result.current
    expect(closed()).toEqual({ direction: 'up', align: 'end' })
    expect(closed('start')).toEqual({ direction: 'up', align: 'start' })
  })

  it('keeps the measured side as it closes, until another layout is asked for', () => {
    const refs = layOut(0)
    const { result, rerender } = renderHook(
      ({ isOpen, direction }: { isOpen: boolean; direction: 'left' | 'right' }) =>
        useFabMenuLayout({ isOpen, direction, itemCount: 2, ...refs }),
      { wrapper: ThemeProvider, initialProps: { isOpen: true, direction: 'left' } }
    )
    // No room on the left of the trigger: a column.
    expect(result.current.direction).toBe('up')
    // Closing, the actions leave from where they were, not from the side asked for.
    rerender({ isOpen: false, direction: 'left' })
    expect(result.current.direction).toBe('up')
    rerender({ isOpen: false, direction: 'right' })
    expect(result.current).toEqual({ direction: 'right', align: 'end' })
  })
})
