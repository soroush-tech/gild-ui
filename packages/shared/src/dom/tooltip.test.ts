import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { tooltipPlacementValues } from '@gild-ui/core/catalog/entries'
import type { FixedTooltipPlacement } from '../props/Tooltip'
import { placementRect } from './anchoredPlacement'
import {
  createTooltipDelays,
  createTooltipGroupState,
  getThemeTooltipGroup,
  getTooltipArrow,
  getTooltipChildName,
  getTooltipDescribedBy,
  getTooltipOrigins,
  getTooltipPlacementOrigins,
  hasTooltipTitle,
  isSameTooltipArrow,
  isTooltipKeyboardFocus,
  resolveTooltipPlacement,
  type TooltipDelayState,
} from './tooltip'

describe('getTooltipOrigins', () => {
  it('puts a tooltip above, centred, by default of its side', () => {
    expect(getTooltipOrigins('top', false)).toEqual({
      anchorOrigin: { vertical: 'top', horizontal: 'center' },
      transformOrigin: { vertical: 'bottom', horizontal: 'center' },
    })
  })

  it('puts it below', () => {
    expect(getTooltipOrigins('bottom', false)).toEqual({
      anchorOrigin: { vertical: 'bottom', horizontal: 'center' },
      transformOrigin: { vertical: 'top', horizontal: 'center' },
    })
  })

  it('lines it up with the start or the end of the child on a vertical side', () => {
    expect(getTooltipOrigins('top-start', false).anchorOrigin.horizontal).toBe('left')
    expect(getTooltipOrigins('bottom-end', false).anchorOrigin.horizontal).toBe('right')
  })

  it('mirrors start and end right to left on a vertical side', () => {
    expect(getTooltipOrigins('top-start', true).anchorOrigin.horizontal).toBe('right')
    expect(getTooltipOrigins('top-end', true).anchorOrigin.horizontal).toBe('left')
    expect(getTooltipOrigins('top', true).anchorOrigin.horizontal).toBe('center')
  })

  it('puts it beside the child, centred', () => {
    expect(getTooltipOrigins('left', false)).toEqual({
      anchorOrigin: { vertical: 'center', horizontal: 'left' },
      transformOrigin: { vertical: 'center', horizontal: 'right' },
    })
    expect(getTooltipOrigins('right', false)).toEqual({
      anchorOrigin: { vertical: 'center', horizontal: 'right' },
      transformOrigin: { vertical: 'center', horizontal: 'left' },
    })
  })

  it('lines it up with the top or the bottom of the child on a horizontal side', () => {
    expect(getTooltipOrigins('left-start', false).anchorOrigin.vertical).toBe('top')
    expect(getTooltipOrigins('right-end', false).anchorOrigin.vertical).toBe('bottom')
  })

  it('swaps left and right right to left, and keeps top and bottom', () => {
    expect(getTooltipOrigins('left', true).anchorOrigin.horizontal).toBe('right')
    expect(getTooltipOrigins('right', true).anchorOrigin.horizontal).toBe('left')
    expect(getTooltipOrigins('top', true).anchorOrigin.vertical).toBe('top')
  })

  it('has origins for every fixed placement', () => {
    for (const placement of tooltipPlacementValues.filter((value) => !value.startsWith('auto'))) {
      expect(
        getTooltipOrigins(placement as FixedTooltipPlacement, false).anchorOrigin
      ).toBeDefined()
    }
  })
})

describe('resolveTooltipPlacement', () => {
  const context = (left: number, top: number, isRtl = false) => ({
    anchorRect: placementRect(top, left, 50, 20),
    surfaceSize: { width: 40, height: 16 },
    viewport: { width: 1000, height: 800 },
    isRtl,
  })

  it('leaves a fixed placement as it is', () => {
    expect(resolveTooltipPlacement('left-end', context(100, 100))).toBe('left-end')
  })

  it('takes the side with the most room', () => {
    expect(resolveTooltipPlacement('auto', context(480, 700))).toBe('top')
    expect(resolveTooltipPlacement('auto', context(480, 10))).toBe('bottom')
    expect(resolveTooltipPlacement('auto', context(10, 390))).toBe('right')
    expect(resolveTooltipPlacement('auto', context(940, 390))).toBe('left')
  })

  it('lines up with the start or the end of that side', () => {
    expect(resolveTooltipPlacement('auto-start', context(480, 700))).toBe('top-start')
    expect(resolveTooltipPlacement('auto-end', context(480, 10))).toBe('bottom-end')
  })

  it('names the sides beside the child as the page does, right to left', () => {
    expect(resolveTooltipPlacement('auto', context(10, 390, true))).toBe('left')
    expect(resolveTooltipPlacement('auto', context(940, 390, true))).toBe('right')
  })

  it('gives the origins of the placement it resolves to', () => {
    expect(getTooltipPlacementOrigins('auto', context(480, 10))).toEqual(
      getTooltipOrigins('bottom', false)
    )
  })
})

describe('getTooltipArrow', () => {
  // A child 100 x 20 at (200, 100); a tooltip 60 x 20.
  const placed = (top: number, left: number) => ({
    anchorRect: placementRect(100, 200, 100, 20),
    surfaceSize: { width: 60, height: 20 },
    viewport: { width: 1000, height: 800 },
    isRtl: false,
    top,
    left,
  })

  it('points down from a tooltip above, and up from one below, at the middle of the child', () => {
    expect(getTooltipArrow(placed(72, 220))).toEqual({ side: 'top', offset: 30 })
    expect(getTooltipArrow(placed(128, 220))).toEqual({ side: 'bottom', offset: 30 })
  })

  it('points sideways from a tooltip beside the child', () => {
    expect(getTooltipArrow(placed(100, 132))).toEqual({ side: 'left', offset: 10 })
    expect(getTooltipArrow(placed(100, 308))).toEqual({ side: 'right', offset: 10 })
  })

  it('keeps the arrow off the corners', () => {
    expect(getTooltipArrow(placed(72, 400)).offset).toBe(8)
    expect(getTooltipArrow(placed(72, 0)).offset).toBe(52)
  })

  it('tells the same arrow', () => {
    expect(isSameTooltipArrow(null, { side: 'top', offset: 1 })).toBe(false)
    expect(isSameTooltipArrow({ side: 'top', offset: 1 }, { side: 'top', offset: 1 })).toBe(true)
    expect(isSameTooltipArrow({ side: 'top', offset: 1 }, { side: 'top', offset: 2 })).toBe(false)
    expect(isSameTooltipArrow({ side: 'top', offset: 1 }, { side: 'left', offset: 1 })).toBe(false)
  })
})

describe('the group of tooltips', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('skips the delay while one is open and for its window after it closed', () => {
    const group = createTooltipGroupState<string>(300)
    const close = vi.fn()
    expect(group.shouldSkipDelay()).toBe(false)
    group.open(close)
    expect(group.shouldSkipDelay()).toBe(true)
    group.closeActive('event')
    expect(close).toHaveBeenCalledWith('event')
    // Another's release does not start the window.
    group.release(vi.fn())
    group.release(close)
    expect(group.shouldSkipDelay()).toBe(true)
    vi.advanceTimersByTime(301)
    expect(group.shouldSkipDelay()).toBe(false)
    expect(() => group.closeActive('event')).not.toThrow()
  })

  it('keeps one group for each theme and window', () => {
    const theme = {}
    expect(getThemeTooltipGroup(theme, 300)).toBe(getThemeTooltipGroup(theme, 300))
    expect(getThemeTooltipGroup(theme, 300)).not.toBe(getThemeTooltipGroup(theme, 500))
    expect(getThemeTooltipGroup({}, 300)).not.toBe(getThemeTooltipGroup(theme, 300))
  })
})

describe('the delays of a tooltip', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  const setUp = (state: Partial<TooltipDelayState<string>> = {}) => {
    const current: TooltipDelayState<string> = {
      isOpen: false,
      isAtPoint: false,
      group: null,
      onOpen: vi.fn(),
      onClose: vi.fn(),
      ...state,
    }
    const setOpen = vi.fn((open: boolean) => {
      current.isOpen = open
    })
    return { current, setOpen, delays: createTooltipDelays(() => current, setOpen) }
  }

  it('opens and closes after their delays, the last ask winning', () => {
    const { current, setOpen, delays } = setUp()
    delays.ask(true, 'enter', 100)
    vi.advanceTimersByTime(99)
    expect(setOpen).not.toHaveBeenCalled()
    delays.ask(false, 'leave', 50)
    vi.advanceTimersByTime(100)
    // Already closed: nothing changes.
    expect(setOpen).not.toHaveBeenCalled()
    delays.ask(true, 'enter', 100)
    vi.advanceTimersByTime(100)
    expect(setOpen).toHaveBeenLastCalledWith(true)
    expect(current.onOpen).toHaveBeenCalledWith('enter')
    delays.ask(false, 'leave', 0)
    vi.advanceTimersByTime(0)
    expect(setOpen).toHaveBeenLastCalledWith(false)
    expect(current.onClose).toHaveBeenCalledWith('leave')
  })

  it('only asks the app when it controls the tooltip', () => {
    const { current, setOpen, delays } = setUp({ isOpenProp: false })
    delays.ask(true, 'enter', 0)
    vi.advanceTimersByTime(0)
    expect(setOpen).not.toHaveBeenCalled()
    expect(current.onOpen).toHaveBeenCalledWith('enter')
  })

  it('drops an open at a point, and keeps a close', () => {
    const { current, delays } = setUp({ isAtPoint: true })
    delays.ask(true, 'enter', 0)
    vi.advanceTimersByTime(0)
    expect(current.onOpen).not.toHaveBeenCalled()
    current.isOpen = true
    delays.ask(false, 'leave', 0)
    vi.advanceTimersByTime(0)
    expect(current.onClose).toHaveBeenCalledWith('leave')
  })

  it('closes the open one of its group as it opens, and starts the window as it closes', () => {
    const group = createTooltipGroupState<string>(300)
    const other = vi.fn()
    group.open(other)
    const { current, delays } = setUp({ group })
    delays.ask(true, 'enter', 0)
    vi.advanceTimersByTime(0)
    expect(other).toHaveBeenCalledWith('enter')
    group.open(delays.closeNow)
    delays.ask(false, 'leave', 0)
    vi.advanceTimersByTime(0)
    expect(current.isOpen).toBe(false)
    expect(group.shouldSkipDelay()).toBe(true)
  })

  it('closes at once, and drops an ask that has not run', () => {
    const { current, setOpen, delays } = setUp({ isOpen: true })
    delays.ask(true, 'enter', 100)
    delays.closeNow('group')
    expect(setOpen).toHaveBeenCalledWith(false)
    expect(current.onClose).toHaveBeenCalledWith('group')
    vi.advanceTimersByTime(100)
    expect(current.onOpen).not.toHaveBeenCalled()
    delays.ask(true, 'enter', 100)
    delays.clear()
    vi.advanceTimersByTime(100)
    expect(current.onOpen).not.toHaveBeenCalled()
  })

  it('runs without callbacks', () => {
    const { delays } = setUp({ onOpen: undefined, onClose: undefined })
    delays.ask(true, 'enter', 0)
    vi.advanceTimersByTime(0)
    expect(() => delays.closeNow('group')).not.toThrow()
  })
})

describe('what the child is named or described by', () => {
  it('names the child by a text title, unless it is hidden or has a name', () => {
    expect(getTooltipChildName('Save', {})).toEqual({ 'aria-label': 'Save' })
    expect(getTooltipChildName({ node: true }, {})).toEqual({})
    expect(getTooltipChildName('Save', { 'aria-hidden': true })).toEqual({})
    expect(getTooltipChildName('Save', { 'aria-hidden': 'true' })).toEqual({})
    expect(getTooltipChildName('Save', { 'aria-label': 'Own' })).toEqual({})
    expect(getTooltipChildName('Save', { 'aria-labelledby': 'x' })).toEqual({})
  })

  it('describes it by the open tooltip, or by the hidden copy the whole time', () => {
    const base = { id: 'tip', descriptionId: 'tip-description', isPersistent: false }
    expect(getTooltipDescribedBy({ ...base, own: undefined, isShown: false })).toBeUndefined()
    expect(getTooltipDescribedBy({ ...base, own: 'own', isShown: true })).toBe('own tip')
    expect(
      getTooltipDescribedBy({ ...base, own: undefined, isShown: false, isPersistent: true })
    ).toBe('tip-description')
    expect(getTooltipDescribedBy({ ...base, own: 'own', isShown: true, isPersistent: true })).toBe(
      'own tip-description'
    )
  })

  it('tells a title from nothing', () => {
    expect(hasTooltipTitle('Save')).toBe(true)
    expect(hasTooltipTitle(0)).toBe(true)
    expect(hasTooltipTitle('')).toBe(false)
    expect(hasTooltipTitle(null)).toBe(false)
    expect(hasTooltipTitle(undefined)).toBe(false)
  })

  it('takes a focus as from the keyboard where :focus-visible is not known', () => {
    const button = document.createElement('button')
    document.body.append(button)
    expect(isTooltipKeyboardFocus(button)).toBe(false)
    expect(isTooltipKeyboardFocus(null)).toBe(true)
    button.remove()
  })
})
