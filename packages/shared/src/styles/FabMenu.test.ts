import { afterEach, describe, expect, it, vi } from 'vitest'
import { darkTheme, type StyleTheme } from '../theme/themes'
import {
  fabMenuAskedLayout,
  fabMenuDrawn,
  fabMenuFocusTarget,
  fabMenuIsBefore,
  fabMenuIsRow,
  fabMenuItemSelector,
  fabMenuItemTimeout,
  fabMenuKeyAction,
  fabMenuLayout,
  fabMenuListShouldForwardProp,
  fabMenuListStyles,
  fabMenuRootShouldForwardProp,
  fabMenuRootStyles,
  fabMenuSpacing,
  fabMenuSystemProps,
  isSameFabMenuLayout,
  measureFabMenuLayout,
  type FabMenuMeasures,
} from './FabMenu'

const theme = darkTheme as unknown as StyleTheme
const clear = `calc(100% + ${darkTheme.space[1]})`

describe('the styles of FabMenu', () => {
  it('is the trigger box, and keeps its style props and its list props to itself', () => {
    expect(fabMenuRootStyles).toEqual({ position: 'relative', display: 'inline-flex' })
    expect(fabMenuSystemProps).toHaveLength(1)
    expect(fabMenuRootShouldForwardProp('m')).toBe(false)
    expect(fabMenuRootShouldForwardProp('id')).toBe(true)
    expect(fabMenuListShouldForwardProp('direction')).toBe(false)
    expect(fabMenuListShouldForwardProp('maxHeight')).toBe(false)
    expect(fabMenuListShouldForwardProp('id')).toBe(true)
  })

  it('is a column above the trigger along its end edge', () => {
    expect(fabMenuListStyles({ theme, direction: 'up', align: 'end' })).toEqual({
      position: 'absolute',
      display: 'flex',
      gap: darkTheme.space[1],
      width: 'max-content',
      flexDirection: 'column',
      bottom: clear,
      insetInlineEnd: 0,
      alignItems: 'flex-end',
    })
  })

  it('is a column below along its start edge, limited and scrolling once measured', () => {
    expect(
      fabMenuListStyles({ theme, direction: 'down', align: 'start', maxWidth: 200, maxHeight: 100 })
    ).toMatchObject({
      top: clear,
      insetInlineStart: 0,
      alignItems: 'flex-start',
      maxWidth: 200,
      maxHeight: 100,
      overflowY: 'auto',
      overscrollBehavior: 'contain',
      scrollbarWidth: 'thin',
      padding: darkTheme.space[0.5],
    })
  })

  it('is a row level with the trigger on its start or end side', () => {
    expect(fabMenuListStyles({ theme, direction: 'left', align: 'end' })).toMatchObject({
      flexDirection: 'row',
      top: 0,
      bottom: 0,
      alignItems: 'center',
      insetInlineEnd: clear,
    })
    expect(fabMenuListStyles({ theme, direction: 'right', align: 'end' })).toMatchObject({
      insetInlineStart: clear,
    })
  })
})

describe('the logic of FabMenu', () => {
  it('knows a row and the side the actions are drawn on', () => {
    expect(fabMenuIsRow('left')).toBe(true)
    expect(fabMenuIsRow('down')).toBe(false)
    expect(fabMenuIsBefore('up')).toBe(true)
    expect(fabMenuIsBefore('right')).toBe(false)
    expect(fabMenuItemSelector).toBe('[data-fab-menu-item]:not(:disabled)')
  })

  it('unfolds from the trigger: the nearest action quickest', () => {
    expect(fabMenuItemTimeout(0, 3, 'down')).toEqual({ enter: 225, exit: 150 })
    expect(fabMenuItemTimeout(0, 3, 'up')).toEqual({ enter: 305, exit: 150 })
    expect(fabMenuItemTimeout(2, 3, 'up')).toEqual({ enter: 225, exit: 150 })
  })

  it('closes on Escape while open only', () => {
    expect(fabMenuKeyAction('Escape', { isOpen: true, direction: 'up' })).toBe('close')
    expect(fabMenuKeyAction('Escape', { isOpen: false, direction: 'up' })).toBeUndefined()
  })

  it('opens on an arrow of its axis, closed', () => {
    expect(fabMenuKeyAction('ArrowUp', { isOpen: false, direction: 'up' })).toBe('open')
    expect(fabMenuKeyAction('ArrowDown', { isOpen: false, direction: 'down' })).toBe('open')
    expect(fabMenuKeyAction('ArrowLeft', { isOpen: false, direction: 'up' })).toBeUndefined()
    expect(fabMenuKeyAction('Home', { isOpen: false, direction: 'up' })).toBeUndefined()
    expect(fabMenuKeyAction('ArrowRight', { isOpen: false, direction: 'left' })).toBe('open')
  })

  it('walks with the arrows of its axis, Home and End, open', () => {
    expect(fabMenuKeyAction('ArrowDown', { isOpen: true, direction: 'up' })).toBe('walk')
    expect(fabMenuKeyAction('End', { isOpen: true, direction: 'left' })).toBe('walk')
    expect(fabMenuKeyAction('ArrowUp', { isOpen: true, direction: 'left' })).toBeUndefined()
    expect(fabMenuKeyAction('a', { isOpen: true, direction: 'up' })).toBeUndefined()
  })

  it('orders the actions and the trigger as they are drawn', () => {
    expect(fabMenuDrawn(['a', 'b'], 't', 'up')).toEqual(['a', 'b', 't'])
    expect(fabMenuDrawn(['a', 'b'], 't', 'right')).toEqual(['t', 'a', 'b'])
  })

  it('moves the focus one step along the axis, or to an end', () => {
    const column = { direction: 'up', isRtl: false, at: 1, last: 2 } as const
    expect(fabMenuFocusTarget('ArrowDown', column)).toBe(2)
    expect(fabMenuFocusTarget('ArrowUp', column)).toBe(0)
    expect(fabMenuFocusTarget('ArrowDown', { ...column, at: 2 })).toBe(2)
    expect(fabMenuFocusTarget('ArrowUp', { ...column, at: 0 })).toBe(0)
    expect(fabMenuFocusTarget('Home', column)).toBe(0)
    expect(fabMenuFocusTarget('End', column)).toBe(2)
    const row = { direction: 'left', isRtl: false, at: 1, last: 2 } as const
    expect(fabMenuFocusTarget('ArrowRight', row)).toBe(2)
    expect(fabMenuFocusTarget('ArrowLeft', row)).toBe(0)
    expect(fabMenuFocusTarget('ArrowLeft', { ...row, isRtl: true })).toBe(2)
  })

  it('reads the spacing of the theme in pixels', () => {
    expect(fabMenuSpacing({ ...darkTheme.space, 1: '8px', 2: '16px' })).toEqual({
      margin: 16,
      gap: 8,
    })
  })

  it('compares two layouts', () => {
    const asked = fabMenuAskedLayout('up')
    expect(asked).toEqual({ direction: 'up', align: 'end' })
    expect(fabMenuAskedLayout('down', 'start')).toEqual({ direction: 'down', align: 'start' })
    expect(isSameFabMenuLayout(asked, { ...asked })).toBe(true)
    expect(isSameFabMenuLayout(asked, { ...asked, direction: 'down' })).toBe(false)
    expect(isSameFabMenuLayout(asked, { ...asked, align: 'start' })).toBe(false)
    expect(isSameFabMenuLayout(asked, { ...asked, maxWidth: 1 })).toBe(false)
    expect(isSameFabMenuLayout(asked, { ...asked, maxHeight: 1 })).toBe(false)
  })
})

// A trigger 40 wide at `left`, 800 from the top, in a window 1600 by 900.
const measures = (left: number, more: Partial<FabMenuMeasures> = {}): FabMenuMeasures => ({
  direction: 'up',
  trigger: { left, right: left + 40, top: 800, bottom: 840 },
  window: { width: 1600, height: 900 },
  isRtl: false,
  rowWidth: () => 300,
  columnHeight: () => 100,
  margin: 16,
  gap: 8,
  ...more,
})

describe('fabMenuLayout', () => {
  it('lines a column up with the edge that has it go toward the side with more room', () => {
    expect(fabMenuLayout(measures(100)).align).toBe('start')
    expect(fabMenuLayout(measures(100, { isRtl: true })).align).toBe('end')
    expect(fabMenuLayout(measures(1500)).align).toBe('end')
    expect(fabMenuLayout(measures(1500, { isRtl: true })).align).toBe('start')
    // The rooms are equal: the end edge.
    expect(fabMenuLayout(measures(780)).align).toBe('end')
  })

  it('keeps an align asked for', () => {
    expect(fabMenuLayout(measures(100, { align: 'end' })).align).toBe('end')
  })

  it('limits a column to the room toward the side it goes', () => {
    // From the trigger's left edge to the window's right, less the margin.
    expect(fabMenuLayout(measures(100)).maxWidth).toBe(1484)
    // From the window's left to the trigger's right edge, less the margin.
    expect(fabMenuLayout(measures(1500)).maxWidth).toBe(1524)
    expect(fabMenuLayout(measures(100, { align: 'end' })).maxWidth).toBe(124)
    expect(fabMenuLayout(measures(1500, { align: 'start', isRtl: true })).maxWidth).toBe(1524)
    expect(fabMenuLayout(measures(-100, { align: 'end' })).maxWidth).toBe(0)
  })

  it('scrolls a column taller than the room it has, and leaves one alone that fits', () => {
    // 800 - 16 - 8 above.
    expect(fabMenuLayout(measures(100, { columnHeight: () => 1000 })).maxHeight).toBe(776)
    expect(fabMenuLayout(measures(100)).maxHeight).toBeUndefined()
    // Below: 900 - 840 - 16 - 8.
    expect(
      fabMenuLayout(measures(100, { direction: 'down', columnHeight: () => 1000 })).maxHeight
    ).toBe(36)
    expect(
      fabMenuLayout({
        ...measures(100, { direction: 'down', columnHeight: () => 1000 }),
        trigger: { left: 100, right: 140, top: 880, bottom: 920 },
      }).maxHeight
    ).toBe(0)
  })

  it('keeps a row where it fits beside the trigger', () => {
    expect(fabMenuLayout(measures(1000, { direction: 'left' }))).toEqual({
      direction: 'left',
      align: 'end',
    })
    expect(fabMenuLayout(measures(100, { direction: 'right' }))).toEqual({
      direction: 'right',
      align: 'end',
    })
    // Right to left, the start side is the window's right.
    expect(fabMenuLayout(measures(100, { direction: 'left', isRtl: true })).direction).toBe('left')
  })

  it('makes a row too wide for its side a column, where there is more room', () => {
    expect(fabMenuLayout(measures(100, { direction: 'left' })).direction).toBe('up')
    expect(
      fabMenuLayout({
        ...measures(100, { direction: 'left' }),
        trigger: { left: 100, right: 140, top: 10, bottom: 50 },
      }).direction
    ).toBe('down')
  })
})

describe('measureFabMenuLayout', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    document.body.replaceChildren()
  })

  const action = (width: number, full: number, shown: number) => {
    const button = document.createElement('button')
    button.setAttribute('data-fab-menu-item', '')
    Object.defineProperty(button, 'offsetWidth', { value: width })
    const label = document.createElement('span')
    label.setAttribute('data-fab-label', '')
    Object.defineProperty(label, 'scrollWidth', { value: full })
    Object.defineProperty(label, 'clientWidth', { value: shown })
    button.append(label)
    return button
  }

  it('measures the trigger, the page and the actions', () => {
    const page = document.createElement('div')
    page.dir = 'rtl'
    const list = document.createElement('div')
    Object.defineProperty(list, 'scrollHeight', { value: 2000 })
    // Two actions, 300 and 350 wide, the second cut by 50: 650, and a step after each.
    list.append(action(300, 80, 80), action(300, 120, 70))
    const trigger = document.createElement('button')
    trigger.getBoundingClientRect = () =>
      ({ left: 1000, right: 1040, top: 800, bottom: 840 }) as DOMRect
    page.append(list, trigger)
    document.body.append(page)
    vi.stubGlobal('innerWidth', 1600)
    vi.stubGlobal('innerHeight', 900)
    // Right to left, the end side is the window's left: 1000 - 16 of room for 666.
    expect(measureFabMenuLayout(list, trigger, { direction: 'right', margin: 16, gap: 8 })).toEqual(
      { direction: 'right', align: 'end' }
    )
    // The start side is its right: 1600 - 1040 - 16 = 544, too little - a column above.
    expect(measureFabMenuLayout(list, trigger, { direction: 'left', margin: 16, gap: 8 })).toEqual({
      direction: 'up',
      align: 'start',
      maxWidth: 1024,
      maxHeight: 776,
    })
  })
})
