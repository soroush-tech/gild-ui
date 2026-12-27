import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  tabMenuPoint,
  TABS_AT_REST,
  deleteOverflowRow,
  fitTabs,
  getFocusableValue,
  getLargestSpace,
  getNextTab,
  getPanelId,
  getTabId,
  getTabStep,
  isSameScroll,
  isSameTabs,
  isTabEnabled,
  measureTabsOverflow,
  middleClickClose,
  moveTabFocus,
  overshoot,
  placeTabsIndicator,
  selectedTabOf,
  tabsIndicatorMove,
  watchTabsIndicator,
  TABS_INDICATOR_LENGTH,
  type TabsIndicatorMove,
  readScroll,
  scrollSelectedTabIntoView,
  scrollTabsByView,
} from './tabs'

afterEach(() => {
  document.body.replaceChildren()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

/** Sets layout values jsdom does not compute. */
const measure = (element: HTMLElement, values: Record<string, number>) => {
  for (const [key, value] of Object.entries(values)) {
    Object.defineProperty(element, key, { configurable: true, value })
  }
  return element
}

const rect = (box: Partial<DOMRect>) => ({ ...new DOMRect(), ...box, toJSON: () => box })

describe('the ids of a tab and its panel', () => {
  it('are made from the base id and the value', () => {
    expect(getTabId('t', 'a')).toBe('t-tab-a')
    expect(getPanelId('t', 2)).toBe('t-panel-2')
  })
})

describe('getFocusableValue', () => {
  const tabs = [
    { value: 'a', disabled: true },
    { value: 'b', disabled: false },
    { value: 'c', disabled: false },
  ]
  it('is the selected tab, else the first enabled one, else none', () => {
    expect(getFocusableValue(tabs, 'c')).toBe('c')
    expect(getFocusableValue(tabs, 'a')).toBe('b')
    expect(getFocusableValue(tabs, null)).toBe('b')
    expect(getFocusableValue([{ value: 'a', disabled: true }], 'a')).toBeNull()
  })
})

describe('getLargestSpace', () => {
  it('is the largest step, or none without steps', () => {
    expect(getLargestSpace([1, 3, 2])).toBe(3)
    expect(getLargestSpace(['0.5', '2'])).toBe('2')
    expect(getLargestSpace([])).toBeUndefined()
  })
})

const tabs = (...labels: string[]) =>
  labels.map((label) => {
    const tab = document.createElement('button')
    if (label.endsWith('!')) tab.setAttribute('aria-disabled', 'true')
    return tab
  })

describe('getNextTab', () => {
  const [a, b, c] = tabs('a', 'b!', 'c')

  it('moves to the next and previous enabled tab, coming round at the ends', () => {
    expect(getNextTab([a, b, c], a, 'next')).toBe(c)
    expect(getNextTab([a, b, c], c, 'next')).toBe(a)
    expect(getNextTab([a, b, c], a, 'previous')).toBe(c)
    expect(getNextTab([a, b, c], c, 'previous')).toBe(a)
  })

  it('goes to the first and last enabled tab', () => {
    const [x, y, z] = tabs('x!', 'y', 'z!')
    expect(getNextTab([x, y, z], null, 'first')).toBe(y)
    expect(getNextTab([x, y, z], null, 'last')).toBe(y)
  })

  it('starts at either end when focus is not on an enabled tab', () => {
    expect(getNextTab([a, b, c], b, 'next')).toBe(a)
    expect(getNextTab([a, b, c], null, 'previous')).toBe(c)
  })

  it('reads aria-disabled', () => {
    expect(isTabEnabled(a)).toBe(true)
    expect(isTabEnabled(b)).toBe(false)
  })
})

describe('getTabStep', () => {
  it('takes the arrows of the orientation, mirrored right to left across a row', () => {
    expect(getTabStep('ArrowRight', false, false)).toBe('next')
    expect(getTabStep('ArrowLeft', false, false)).toBe('previous')
    expect(getTabStep('ArrowLeft', false, true)).toBe('next')
    expect(getTabStep('ArrowRight', false, true)).toBe('previous')
    expect(getTabStep('ArrowDown', true, true)).toBe('next')
    expect(getTabStep('ArrowUp', true, false)).toBe('previous')
    expect(getTabStep('ArrowDown', false, false)).toBeUndefined()
  })

  it('takes Home and End, and no other key', () => {
    expect(getTabStep('Home', false, false)).toBe('first')
    expect(getTabStep('End', true, false)).toBe('last')
    expect(getTabStep('a', false, false)).toBeUndefined()
  })
})

describe('moveTabFocus', () => {
  const row = (dir = 'ltr') => {
    const list = document.createElement('div')
    list.setAttribute('dir', dir)
    const [a, b, c] = tabs('a', 'b!', 'c')
    for (const tab of [a, b, c]) tab.dataset.tab = ''
    const other = document.createElement('button')
    list.append(a, b, c, other)
    document.body.append(list)
    return { list, a, c, other }
  }
  const press = (target: HTMLElement, key: string) => {
    const event = new KeyboardEvent('keydown', { key, cancelable: true })
    Object.defineProperty(event, 'target', { value: target })
    return event
  }

  it('moves focus to the tab a key steps to, and says it did', () => {
    const { list, a, c } = row()
    a.focus()
    const event = press(a, 'ArrowRight')
    expect(moveTabFocus(list, event, false)).toBe(true)
    expect(event.defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(c)
  })

  it('mirrors the arrows right to left', () => {
    const { list, a, c } = row('rtl')
    a.focus()
    moveTabFocus(list, press(a, 'ArrowLeft'), false)
    expect(document.activeElement).toBe(c)
  })

  it('leaves other keys, and keys on what is not a tab, alone', () => {
    const { list, a, other } = row()
    const letter = press(a, 'x')
    expect(moveTabFocus(list, letter, false)).toBe(false)
    expect(letter.defaultPrevented).toBe(false)
    expect(moveTabFocus(list, press(other, 'ArrowRight'), false)).toBe(false)
  })
})

// Four tabs, 100px each.
const values = ['a', 'b', 'c', 'd']
const sizes = new Map(values.map((value) => [value, 100]))

describe('middleClickClose', () => {
  it('holds back the press of the middle button and closes on its click', () => {
    const close = vi.fn()
    const { onMouseDown, onAuxClick } = middleClickClose(close) as Required<
      ReturnType<typeof middleClickClose>
    >
    const middle = { button: 1, preventDefault: vi.fn() }
    const right = { button: 2, preventDefault: vi.fn() }
    onMouseDown(middle)
    onMouseDown(right)
    expect(middle.preventDefault).toHaveBeenCalledOnce()
    expect(right.preventDefault).not.toHaveBeenCalled()
    onAuxClick(right)
    expect(close).not.toHaveBeenCalled()
    onAuxClick(middle)
    expect(close).toHaveBeenCalledOnce()
  })

  it('gives a tab that does not close no handlers', () => {
    expect(middleClickClose(undefined)).toEqual({})
  })
})

describe('deleteOverflowRow', () => {
  const hidden = [
    { value: 'a', disabled: false, closeLabel: 'Close A' },
    { value: 2, disabled: false },
  ]
  const rowOf = (value: string) => {
    const row = document.createElement('li')
    row.dataset.value = value
    return { target: row }
  }

  it('closes the closable tab of the row the key was pressed on', () => {
    const close = vi.fn()
    expect(deleteOverflowRow(hidden, close)(rowOf('a'))).toBeUndefined()
    expect(close).toHaveBeenCalledWith('a')
  })

  it('leaves the key to the browser on a row whose tab does not close, or none', () => {
    const close = vi.fn()
    expect(deleteOverflowRow(hidden, close)(rowOf('2'))).toBe(false)
    expect(deleteOverflowRow(hidden, close)(rowOf('z'))).toBe(false)
    expect(close).not.toHaveBeenCalled()
    // With no one to tell, it does nothing.
    expect(deleteOverflowRow(hidden, undefined)(rowOf('a'))).toBeUndefined()
  })
})

describe('tabMenuPoint', () => {
  it('opens at the bottom start corner of what opened it, the window corner for no element', () => {
    const tab = document.createElement('button')
    vi.spyOn(tab, 'getBoundingClientRect').mockReturnValue(new DOMRect(40, 10, 100, 30))
    expect(tabMenuPoint(tab)).toEqual({ top: 40, left: 40 })
    expect(tabMenuPoint(null)).toEqual({ top: 0, left: 0 })
    expect(tabMenuPoint(window)).toEqual({ top: 0, left: 0 })
  })
})

describe('fitTabs', () => {
  it('keeps the tabs that fit whole, in order, and lists the rest', () => {
    expect(fitTabs(values, 'a', sizes, 250, 0)).toEqual(['c', 'd'])
    expect(fitTabs(values, 'a', sizes, 400, 0)).toEqual([])
  })

  it('counts the gap between tabs', () => {
    expect(fitTabs(values, 'a', sizes, 300, 10)).toEqual(['c', 'd'])
  })

  it('takes the selected tab first, wherever it sits', () => {
    expect(fitTabs(values, 'd', sizes, 250, 0)).toEqual(['b', 'c'])
  })

  it('ends the row at the first tab that does not fit, so a later short one waits too', () => {
    const uneven = new Map([...sizes, ['b', 300], ['c', 20]])
    expect(fitTabs(values, 'a', uneven, 250, 0)).toEqual(['b', 'c', 'd'])
  })

  it('draws the selected tab even when it alone is larger than the room', () => {
    expect(fitTabs(values, 'b', sizes, 50, 0)).toEqual(['a', 'c', 'd'])
  })

  it('fits with nothing selected, or a selection not among the tabs', () => {
    expect(fitTabs(values, null, sizes, 250, 0)).toEqual(['c', 'd'])
    expect(fitTabs(values, 'x', sizes, 250, 0)).toEqual(['c', 'd'])
  })

  it('counts a tab not measured yet as nothing, so it is drawn and measured', () => {
    expect(fitTabs(['a', 'new'], 'a', sizes, 100, 0)).toEqual([])
  })

  it('lists nothing while no room is measured', () => {
    expect(fitTabs(values, 'a', sizes, 0, 0)).toEqual([])
  })
})

describe('measureTabsOverflow', () => {
  const list = (isVertical: boolean) => {
    const element = document.createElement('div')
    element.style.padding = '5px'
    element.style.gap = '10px'
    for (const value of [1, 2, 3]) {
      const tab = document.createElement('div')
      tab.dataset.tabValue = String(value)
      vi.spyOn(tab, 'getBoundingClientRect').mockReturnValue(rect({ width: 100, height: 40 }))
      element.append(tab)
    }
    document.body.append(element)
    return measure(element, isVertical ? { clientHeight: 100 } : { clientWidth: 220 })
  }

  it('measures each drawn tab along the row and lists those that do not fit', () => {
    const kept = new Map()
    // 220 less 10 of padding: two tabs and a gap.
    expect(measureTabsOverflow(list(false), [1, 2, 3], 1, kept, false)).toEqual([3])
    expect(kept.get(2)).toBe(100)
  })

  it('measures down a column by height', () => {
    const kept = new Map()
    // 100 less 10 of padding: two tabs of 40 and a gap.
    expect(measureTabsOverflow(list(true), [1, 2, 3], 1, kept, true)).toEqual([3])
    expect(kept.get(1)).toBe(40)
  })

  it('reads a missing padding or gap as none', () => {
    const element = measure(document.createElement('div'), { clientWidth: 100 })
    document.body.append(element)
    expect(measureTabsOverflow(element, [1], 1, new Map([[1, 100]]), false)).toEqual([])
  })
})

describe('isSameTabs', () => {
  it('is whether two lists are the same, in order', () => {
    expect(isSameTabs([1, 2], [1, 2])).toBe(true)
    expect(isSameTabs([1, 2], [2, 1])).toBe(false)
    expect(isSameTabs([1], [1, 2])).toBe(false)
  })
})

describe('tabsIndicatorMove', () => {
  // The box a move draws over a list: as long as `room`, at its start, scaled about its middle and then
  // shifted.
  const drawn = (room: number, { shift, scale }: TabsIndicatorMove) => {
    const middle = room / 2 + shift
    return { start: middle - (room * scale) / 2, end: middle + (room * scale) / 2 }
  }
  const lerp = (from: number, to: number, at: number) => from + (to - from) * at

  it('covers the stretch of the list it is given, from a box of any length', () => {
    for (const room of [1, 300, 412.5]) {
      for (const [start, length] of [
        [0, 80],
        [80, 120],
        [250, 100],
        [37.25, 0.5],
      ]) {
        const box = drawn(room, tabsIndicatorMove(start, length, room))
        expect(box.start).toBeCloseTo(start, 9)
        expect(box.end).toBeCloseTo(start + length, 9)
      }
    }
  })

  it('is the translate((L - R) / 2) scale(1 - L - R) of a stretch of the room', () => {
    // A stretch of a 400 long room from 50 to 150: L is 0.125, R is 0.625.
    expect(tabsIndicatorMove(50, 100, 400)).toEqual({
      shift: ((0.125 - 0.625) / 2) * 400,
      scale: 0.25,
    })
  })

  it('passes over the stretches moving the edges did, at every moment between two', () => {
    const from = { start: 0, length: 80 }
    const to = { start: 200, length: 120 }
    for (const room of [1, 400]) {
      const a = tabsIndicatorMove(from.start, from.length, room)
      const b = tabsIndicatorMove(to.start, to.length, room)
      for (let at = 0; at <= 1; at += 0.125) {
        // The browser and the motion driver take each number of the transform along on its own.
        const box = drawn(room, {
          shift: lerp(a.shift, b.shift, at),
          scale: lerp(a.scale, b.scale, at),
        })
        const start = lerp(from.start, to.start, at)
        const length = lerp(from.length, to.length, at)
        expect(box.start).toBeCloseTo(start, 9)
        expect(box.end).toBeCloseTo(start + length, 9)
      }
    }
  })
})

describe('placeTabsIndicator', () => {
  const setUp = (dir = 'ltr') => {
    const list = measure(document.createElement('div'), { clientWidth: 400 })
    list.setAttribute('dir', dir)
    const tab = measure(document.createElement('div'), {
      offsetLeft: 50,
      offsetWidth: 100,
      offsetTop: 20,
      offsetHeight: 30,
    })
    tab.dataset.tabSelected = ''
    const indicator = document.createElement('span')
    list.append(tab, indicator)
    document.body.append(list)
    return { list, indicator }
  }
  // The stretch a move draws from the one pixel long box at the start edge.
  const stretchOf = ({ shift, scale }: TabsIndicatorMove) => {
    const middle = TABS_INDICATOR_LENGTH / 2 + shift
    return {
      start: middle - (TABS_INDICATOR_LENGTH * scale) / 2,
      length: TABS_INDICATOR_LENGTH * scale,
    }
  }

  it('hides itself while no tab is selected, with no move', () => {
    const list = document.createElement('div')
    const indicator = document.createElement('span')
    const move = vi.fn()
    placeTabsIndicator(indicator, list, false, move)
    expect(indicator.style.display).toBe('none')
    expect(move).not.toHaveBeenCalled()
  })

  it('lies under the selected tab of a row, from its start edge', () => {
    const { list, indicator } = setUp()
    const move = vi.fn()
    placeTabsIndicator(indicator, list, false, move)
    expect(indicator.style.display).toBe('block')
    expect(move).toHaveBeenCalledWith({ shift: 99.5, scale: 100 })
    expect(stretchOf(move.mock.calls[0][0])).toEqual({ start: 50, length: 100 })
  })

  it('measures from the right edge right to left', () => {
    const { list, indicator } = setUp('rtl')
    const move = vi.fn()
    placeTabsIndicator(indicator, list, false, move)
    // 400 - 50 - 100 from the right edge, where the old inset-inline-start was 250px.
    expect(stretchOf(move.mock.calls[0][0])).toEqual({ start: 250, length: 100 })
  })

  it('lies beside the selected tab of a column', () => {
    const { list, indicator } = setUp()
    const move = vi.fn()
    placeTabsIndicator(indicator, list, true, move)
    expect(stretchOf(move.mock.calls[0][0])).toEqual({ start: 20, length: 30 })
  })

  it('shows the line only after it is moved, so it is first drawn in its place', () => {
    const { list, indicator } = setUp()
    indicator.style.display = 'none'
    placeTabsIndicator(indicator, list, false, () => {
      expect(indicator.style.display).toBe('none')
    })
    expect(indicator.style.display).toBe('block')
  })

  // A root (`data-tab-selected`, positioned, with a border) that holds the tab (`data-tab`) and the
  // buttons beside it: 121px of label in a 162px root, as measured on the docs site.
  const setUpRoot = (dir = 'ltr') => {
    const list = measure(document.createElement('div'), { clientWidth: 400, clientTop: 0 })
    list.setAttribute('dir', dir)
    const root = measure(document.createElement('div'), {
      offsetLeft: 50,
      offsetTop: 10,
      offsetWidth: 162,
      offsetHeight: 40,
      offsetParent: list,
      clientLeft: 1,
      clientTop: 1,
    })
    root.dataset.tabSelected = ''
    const tab = measure(document.createElement('button'), {
      offsetLeft: 0,
      offsetTop: 0,
      offsetWidth: 121,
      offsetHeight: 38,
      offsetParent: root,
    })
    tab.dataset.tab = ''
    const menu = document.createElement('button')
    menu.dataset.tabMenu = ''
    root.append(tab, menu)
    const indicator = document.createElement('span')
    list.append(root, indicator)
    document.body.append(list)
    return { list, root, tab, indicator }
  }

  it('spans the tab itself, not the buttons beside it in its root', () => {
    const { list, indicator } = setUpRoot()
    const move = vi.fn()
    placeTabsIndicator(indicator, list, false, move)
    // The root's offset, its border, then the tab's offset in it.
    expect(stretchOf(move.mock.calls[0][0])).toEqual({ start: 51, length: 121 })
  })

  it('spans the tab itself right to left and down a column', () => {
    const rtl = setUpRoot('rtl')
    const move = vi.fn()
    placeTabsIndicator(rtl.indicator, rtl.list, false, move)
    expect(stretchOf(move.mock.calls[0][0])).toEqual({ start: 400 - 51 - 121, length: 121 })
    document.body.replaceChildren()
    const column = setUpRoot()
    placeTabsIndicator(column.indicator, column.list, true, move)
    expect(stretchOf(move.mock.calls[1][0])).toEqual({ start: 11, length: 38 })
  })

  it('stops at a box that is not positioned in the list, as a layout with none gives', () => {
    const { list, tab, indicator } = setUpRoot()
    measure(tab, { offsetParent: null })
    const move = vi.fn()
    placeTabsIndicator(indicator, list, false, move)
    expect(stretchOf(move.mock.calls[0][0])).toEqual({ start: 0, length: 121 })
  })
})

describe('selectedTabOf', () => {
  it('is the tab inside the selected root, else the root itself, else none', () => {
    const list = document.createElement('div')
    expect(selectedTabOf(list)).toBeNull()
    const root = document.createElement('div')
    root.dataset.tabSelected = ''
    list.append(root)
    expect(selectedTabOf(list)).toBe(root)
    const tab = document.createElement('button')
    tab.dataset.tab = ''
    root.append(tab)
    expect(selectedTabOf(list)).toBe(tab)
  })
})

describe('watchTabsIndicator', () => {
  class Observer {
    static last: Observer
    readonly observed = new Set<Element>()
    isConnected = true
    constructor(readonly callback: () => void) {
      Observer.last = this
    }
    observe(element: Element) {
      this.observed.add(element)
    }
    unobserve(element: Element) {
      this.observed.delete(element)
    }
    disconnect() {
      this.observed.clear()
      this.isConnected = false
    }
  }

  const tabIn = (list: HTMLElement, isSelected: boolean) => {
    const root = document.createElement('div')
    if (isSelected) root.dataset.tabSelected = ''
    const tab = document.createElement('button')
    tab.dataset.tab = ''
    root.append(tab)
    list.append(root)
    return { root, tab }
  }

  it('places the line again when the list or the selected tab resizes, and follows the selection', () => {
    vi.stubGlobal('ResizeObserver', Observer)
    const list = document.createElement('div')
    const first = tabIn(list, true)
    const second = tabIn(list, false)
    const place = vi.fn()
    const watch = watchTabsIndicator(list, place)
    const observer = Observer.last
    expect([...observer.observed]).toEqual([list])
    watch.follow()
    expect([...observer.observed]).toEqual([list, first.tab])
    observer.callback()
    expect(place).toHaveBeenCalledTimes(1)
    // The same tab is watched once.
    watch.follow()
    expect([...observer.observed]).toEqual([list, first.tab])
    delete first.root.dataset.tabSelected
    second.root.dataset.tabSelected = ''
    watch.follow()
    expect([...observer.observed]).toEqual([list, second.tab])
    delete second.root.dataset.tabSelected
    watch.follow()
    expect([...observer.observed]).toEqual([list])
    watch.stop()
    expect(observer.isConnected).toBe(false)
  })

  it('watches nothing where there is no ResizeObserver, as on a server', () => {
    vi.stubGlobal('ResizeObserver', undefined)
    const watch = watchTabsIndicator(document.createElement('div'), vi.fn())
    expect(() => {
      watch.follow()
      watch.stop()
    }).not.toThrow()
  })
})

interface Box {
  clientWidth?: number
  scrollWidth?: number
  scrollLeft?: number
  clientHeight?: number
  scrollHeight?: number
  scrollTop?: number
}

describe('readScroll', () => {
  const element = (box: Box) => box as unknown as HTMLElement

  it('reads overflow and each side, start edge first', () => {
    expect(
      readScroll(element({ clientWidth: 100, scrollWidth: 100, scrollLeft: 0 }), false)
    ).toEqual(TABS_AT_REST)
    expect(
      readScroll(element({ clientWidth: 100, scrollWidth: 300, scrollLeft: 100 }), false)
    ).toEqual({ isOverflowing: true, canScrollStart: true, canScrollEnd: true })
  })

  it('reads a right-to-left offset, counting down from 0', () => {
    expect(
      readScroll(element({ clientWidth: 100, scrollWidth: 300, scrollLeft: -200 }), false)
    ).toEqual({ isOverflowing: true, canScrollStart: true, canScrollEnd: false })
  })

  it('reads a column by its height', () => {
    expect(
      readScroll(element({ clientHeight: 100, scrollHeight: 300, scrollTop: 0 }), true)
    ).toEqual({ isOverflowing: true, canScrollStart: false, canScrollEnd: true })
  })

  it('compares two readings', () => {
    expect(isSameScroll(TABS_AT_REST, { ...TABS_AT_REST })).toBe(true)
    expect(isSameScroll(TABS_AT_REST, { ...TABS_AT_REST, isOverflowing: true })).toBe(false)
    expect(isSameScroll(TABS_AT_REST, { ...TABS_AT_REST, canScrollStart: true })).toBe(false)
    expect(isSameScroll(TABS_AT_REST, { ...TABS_AT_REST, canScrollEnd: true })).toBe(false)
  })
})

describe('scrollTabsByView', () => {
  const list = (dir = 'ltr') => {
    const element = measure(document.createElement('div'), { clientWidth: 200, clientHeight: 80 })
    element.setAttribute('dir', dir)
    element.scrollBy = vi.fn()
    document.body.append(element)
    return element
  }

  it('scrolls a view toward the end, smoothly', () => {
    const element = list()
    scrollTabsByView(element, 1, false)
    expect(element.scrollBy).toHaveBeenCalledWith({ left: 200, behavior: 'smooth' })
  })

  it('scrolls leftward toward the end right to left, and down a column by its height', () => {
    const element = list('rtl')
    scrollTabsByView(element, 1, false)
    expect(element.scrollBy).toHaveBeenCalledWith({ left: -200, behavior: 'smooth' })
    scrollTabsByView(element, -1, true)
    expect(element.scrollBy).toHaveBeenCalledWith({ top: -80, behavior: 'smooth' })
  })

  it('jumps when motion is reduced', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }))
    const element = list()
    scrollTabsByView(element, 1, false)
    expect(element.scrollBy).toHaveBeenCalledWith({ left: 200, behavior: 'auto' })
  })

  it('scrolls smoothly where the window cannot answer a media query', () => {
    vi.stubGlobal('matchMedia', undefined)
    const element = list()
    scrollTabsByView(element, 1, false)
    expect(element.scrollBy).toHaveBeenCalledWith({ left: 200, behavior: 'smooth' })
  })
})

describe('overshoot', () => {
  it('is how far a span lies past its view: negative before it, 0 inside it', () => {
    expect(overshoot(10, 20, 0, 100)).toBe(0)
    expect(overshoot(-5, 20, 0, 100)).toBe(-5)
    expect(overshoot(90, 130, 0, 100)).toBe(30)
  })
})

describe('scrollSelectedTabIntoView', () => {
  const row = (withSelected = true) => {
    const element = document.createElement('div')
    // jsdom does not scroll: the offsets are plain values here.
    for (const key of ['scrollLeft', 'scrollTop']) {
      Object.defineProperty(element, key, { configurable: true, writable: true, value: 0 })
    }
    vi.spyOn(element, 'getBoundingClientRect').mockReturnValue(
      rect({ left: 0, right: 100, top: 0, bottom: 100 })
    )
    const tab = document.createElement('div')
    if (withSelected) tab.dataset.tabSelected = ''
    vi.spyOn(tab, 'getBoundingClientRect').mockReturnValue(
      rect({ left: 120, right: 160, top: 110, bottom: 150 })
    )
    element.append(tab)
    return element
  }

  it('scrolls the row, along it or down it, until the selected tab is in view', () => {
    const across = row()
    scrollSelectedTabIntoView(across, false)
    expect(across.scrollLeft).toBe(60)
    const down = row()
    scrollSelectedTabIntoView(down, true)
    expect(down.scrollTop).toBe(50)
  })

  it('does nothing while no tab is selected', () => {
    const element = row(false)
    scrollSelectedTabIntoView(element, false)
    expect(element.scrollLeft).toBe(0)
  })
})
