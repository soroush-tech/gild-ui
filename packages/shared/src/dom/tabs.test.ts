import { afterEach, describe, expect, it, vi } from 'vitest'
import {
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

  it('hides itself while no tab is selected', () => {
    const list = document.createElement('div')
    const indicator = document.createElement('span')
    placeTabsIndicator(indicator, list, false)
    expect(indicator.style.display).toBe('none')
  })

  it('lies under the selected tab of a row, from its start edge', () => {
    const { list, indicator } = setUp()
    indicator.style.top = '3px'
    placeTabsIndicator(indicator, list, false)
    expect(indicator.style.display).toBe('block')
    expect(indicator.style.getPropertyValue('inset-inline-start')).toBe('50px')
    expect(indicator.style.width).toBe('100px')
    expect(indicator.style.top).toBe('')
  })

  it('measures from the right edge right to left', () => {
    const { list, indicator } = setUp('rtl')
    placeTabsIndicator(indicator, list, false)
    expect(indicator.style.getPropertyValue('inset-inline-start')).toBe('250px')
  })

  it('lies beside the selected tab of a column', () => {
    const { list, indicator } = setUp()
    indicator.style.width = '9px'
    placeTabsIndicator(indicator, list, true)
    expect(indicator.style.top).toBe('20px')
    expect(indicator.style.height).toBe('30px')
    expect(indicator.style.width).toBe('')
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
