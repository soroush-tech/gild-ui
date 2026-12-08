import { describe, expect, it } from 'vitest'
import { placementRect } from './anchoredPlacement'
import {
  createTypeahead,
  findRowByText,
  flipMenuAlign,
  getMenuAutoFocusRow,
  getMenuKeyTarget,
  getMenuOrigins,
  getMenuPlacementOrigins,
  getMenuStep,
  getNextRow,
  getOwnRows,
  getRowText,
  hasRoomBeside,
  isContextMenuKey,
  isMenuCramped,
  isMenuFlipped,
  isMenuOpenKey,
  isPrintableKey,
  isRowEnabled,
  menuInwardKey,
  menuOutwardKey,
} from './menu'

const build = (html: string) => {
  const host = document.createElement('div')
  host.innerHTML = html
  return host.querySelector<HTMLElement>('[role="menu"]')!
}

const rows = (...labels: string[]) =>
  labels.map((label) => {
    const row = document.createElement('li')
    row.textContent = label.replace('!', '')
    if (label.endsWith('!')) row.setAttribute('aria-disabled', 'true')
    return row
  })

const labelled = (label: string, { isDisabled = false, shortcut = '' } = {}) => {
  const element = document.createElement('li')
  element.innerHTML = `<span data-menu-label>${label}</span><span>${shortcut}</span>`
  if (isDisabled) element.setAttribute('aria-disabled', 'true')
  return element
}

describe('getMenuOrigins', () => {
  it('lines a list up under its trigger, from the start or end edge', () => {
    expect(getMenuOrigins('below', 'start', false)).toEqual({
      anchorOrigin: { vertical: 'bottom', horizontal: 'left' },
      transformOrigin: { vertical: 'top', horizontal: 'left' },
    })
    expect(getMenuOrigins('below', 'end', false)).toEqual({
      anchorOrigin: { vertical: 'bottom', horizontal: 'right' },
      transformOrigin: { vertical: 'top', horizontal: 'right' },
    })
  })

  it('mirrors the edges in a right-to-left page', () => {
    expect(getMenuOrigins('below', 'start', true).anchorOrigin.horizontal).toBe('right')
    expect(getMenuOrigins('below', 'end', true).anchorOrigin.horizontal).toBe('left')
  })

  it("opens a submenu past its row's far edge", () => {
    expect(getMenuOrigins('beside', 'start', false)).toEqual({
      anchorOrigin: { vertical: 'top', horizontal: 'right' },
      transformOrigin: { vertical: 'top', horizontal: 'left' },
    })
    expect(getMenuOrigins('beside', 'end', false)).toEqual({
      anchorOrigin: { vertical: 'top', horizontal: 'left' },
      transformOrigin: { vertical: 'top', horizontal: 'right' },
    })
    expect(getMenuOrigins('beside', 'start', true).anchorOrigin.horizontal).toBe('left')
  })
})

describe('hasRoomBeside', () => {
  // A row 100px wide, 300px from the left of a 1000px window, kept 16px from its edges.
  const row = { left: 300, width: 100 }

  it('fits a list on the side with room - after the row, or before it', () => {
    expect(hasRoomBeside(row, 584, 1000, 16)).toBe(true)
    expect(hasRoomBeside({ ...row, left: 800 }, 784, 1000, 16)).toBe(true)
  })

  it('has no room when the list is wider than either side', () => {
    expect(hasRoomBeside(row, 585, 1000, 16)).toBe(false)
  })
})

describe('the placement of a submenu', () => {
  const context = (left: number, width: number) => ({
    anchorRect: placementRect(100, left, 100, 30),
    surfaceSize: { width, height: 200 },
    viewport: { width: 1000, height: 800 },
    isRtl: false,
  })

  it('opens under its row when there is no room beside it', () => {
    expect(isMenuCramped('beside', context(300, 700), 16)).toBe(true)
    expect(isMenuCramped('below', context(300, 700), 16)).toBe(false)
    expect(getMenuPlacementOrigins('beside', 'start', 16, context(300, 700))).toEqual(
      getMenuOrigins('below', 'start', false)
    )
    expect(getMenuPlacementOrigins('beside', 'start', 16, context(300, 200))).toEqual(
      getMenuOrigins('beside', 'start', false)
    )
  })

  it('tells when a list beside its row opened the other way', () => {
    // Asked to open to the right of a row at 300, it landed to its left.
    expect(
      isMenuFlipped('beside', 'start', 16, { ...context(300, 200), top: 100, left: 100 })
    ).toBe(true)
    expect(
      isMenuFlipped('beside', 'start', 16, { ...context(300, 200), top: 100, left: 400 })
    ).toBe(false)
    // A list under its row, cramped or asked for, is never flipped.
    expect(isMenuFlipped('beside', 'start', 16, { ...context(300, 700), top: 130, left: 0 })).toBe(
      false
    )
    expect(isMenuFlipped('below', 'start', 16, { ...context(300, 200), top: 130, left: 0 })).toBe(
      false
    )
  })

  it('turns the edge round', () => {
    expect(flipMenuAlign('start')).toBe('end')
    expect(flipMenuAlign('end')).toBe('start')
  })
})

describe('getOwnRows', () => {
  it('finds every row role of the list, in order', () => {
    const list = build(`
      <ul role="menu">
        <li role="menuitem">A</li>
        <li role="separator"></li>
        <li role="menuitemradio">B</li>
        <li role="menuitemcheckbox">C</li>
      </ul>`)
    expect(getOwnRows(list).map((row) => row.textContent)).toEqual(['A', 'B', 'C'])
  })

  it("leaves out a nested submenu's rows", () => {
    const list = build(`
      <ul role="menu">
        <li role="none">
          <div role="menuitem">Parent</div>
          <ul role="menu"><li role="menuitem">Child</li></ul>
        </li>
        <li role="menuitem">Sibling</li>
      </ul>`)
    expect(getOwnRows(list).map((row) => row.textContent)).toEqual(['Parent', 'Sibling'])
  })
})

describe('isRowEnabled', () => {
  it('is false only for aria-disabled="true"', () => {
    const row = document.createElement('li')
    expect(isRowEnabled(row)).toBe(true)
    row.setAttribute('aria-disabled', 'false')
    expect(isRowEnabled(row)).toBe(true)
    row.setAttribute('aria-disabled', 'true')
    expect(isRowEnabled(row)).toBe(false)
  })
})

describe('getNextRow', () => {
  const [a, b, c, d] = rows('a', 'b!', 'c', 'd')

  it('moves to the next and previous enabled row, skipping disabled ones', () => {
    expect(getNextRow([a, b, c, d], a, 'next', true)).toBe(c)
    expect(getNextRow([a, b, c, d], c, 'previous', true)).toBe(a)
  })

  it('wraps past either end when shouldWrap', () => {
    expect(getNextRow([a, b, c, d], d, 'next', true)).toBe(a)
    expect(getNextRow([a, b, c, d], a, 'previous', true)).toBe(d)
  })

  it('stays put at either end without shouldWrap', () => {
    expect(getNextRow([a, b, c, d], d, 'next', false)).toBeUndefined()
    expect(getNextRow([a, b, c, d], a, 'previous', false)).toBeUndefined()
  })

  it('goes to the first and last enabled row', () => {
    const [x, y, z] = rows('x!', 'y', 'z!')
    expect(getNextRow([x, y, z], null, 'first', true)).toBe(y)
    expect(getNextRow([x, y, z], null, 'last', true)).toBe(y)
  })

  it('starts at either end when focus is not on a row', () => {
    expect(getNextRow([a, b, c, d], null, 'next', true)).toBe(a)
    expect(getNextRow([a, b, c, d], b, 'previous', true)).toBe(d)
  })
})

describe('getRowText', () => {
  it('reads the label only, not the shortcut, lower-cased and trimmed', () => {
    expect(getRowText(labelled(' Rename ', { shortcut: 'F2' }))).toBe('rename')
  })

  it('falls back to the whole row without a label slot', () => {
    const element = document.createElement('li')
    element.textContent = 'Plain'
    expect(getRowText(element)).toBe('plain')
  })

  it('reads an empty row as empty', () => {
    expect(getRowText(document.createElement('li'))).toBe('')
  })
})

describe('findRowByText', () => {
  const redo = labelled('Redo')
  const rename = labelled('Rename')
  const reload = labelled('Reload', { isDisabled: true })
  const run = labelled('Run')
  const list = [redo, rename, reload, run]

  it('cycles through the rows starting with a repeated key, skipping disabled ones', () => {
    expect(findRowByText(list, null, 'r')).toBe(redo)
    expect(findRowByText(list, redo, 'r')).toBe(rename)
    expect(findRowByText(list, rename, 'rr')).toBe(run)
    expect(findRowByText(list, run, 'rrr')).toBe(redo)
  })

  it('matches a typed prefix from the current row onward', () => {
    expect(findRowByText(list, redo, 're')).toBe(redo)
    expect(findRowByText(list, redo, 'ren')).toBe(rename)
    expect(findRowByText(list, null, 'ru')).toBe(run)
  })

  it('is case-insensitive and finds nothing without a match', () => {
    expect(findRowByText(list, null, 'RU')).toBe(run)
    expect(findRowByText(list, null, 'x')).toBeUndefined()
  })
})

describe('the keys of a menu', () => {
  it('reads printable keys, the context-menu keys and the keys that open a menu', () => {
    expect(isPrintableKey({ key: 'a' })).toBe(true)
    expect(isPrintableKey({ key: 'a', ctrlKey: true })).toBe(false)
    expect(isPrintableKey({ key: 'a', metaKey: true })).toBe(false)
    expect(isPrintableKey({ key: 'a', altKey: true })).toBe(false)
    expect(isPrintableKey({ key: 'Enter' })).toBe(false)
    expect(isContextMenuKey({ key: 'ContextMenu' })).toBe(true)
    expect(isContextMenuKey({ key: 'F10', shiftKey: true })).toBe(true)
    expect(isContextMenuKey({ key: 'F10' })).toBe(false)
    expect(isMenuOpenKey('ArrowDown')).toBe(true)
    expect(isMenuOpenKey('ArrowUp')).toBe(true)
    expect(isMenuOpenKey('Enter')).toBe(false)
  })

  it('swaps the keys of a submenu and of a menu bar right to left', () => {
    expect(menuInwardKey(false)).toBe('ArrowRight')
    expect(menuInwardKey(true)).toBe('ArrowLeft')
    expect(menuOutwardKey(false)).toBe('ArrowLeft')
    expect(menuOutwardKey(true)).toBe('ArrowRight')
    expect(getMenuStep('ArrowRight', false)).toBe(1)
    expect(getMenuStep('ArrowLeft', false)).toBe(-1)
    expect(getMenuStep('ArrowRight', true)).toBe(-1)
  })

  it('builds a type-ahead query from keys typed close together', () => {
    let now = 1000
    const typeahead = createTypeahead(() => now)
    expect(typeahead('r')).toBe('r')
    now += 100
    expect(typeahead('e')).toBe('re')
    now += 600
    expect(typeahead('x')).toBe('x')
    expect(createTypeahead()('a')).toBe('a')
  })

  it('moves to the row a key steps to, or types to', () => {
    const [a, b, c] = rows('apple', 'banana', 'cherry')
    const typeahead = createTypeahead(() => 0)
    expect(getMenuKeyTarget({ key: 'ArrowDown' }, [a, b, c], a, true, typeahead)).toEqual({
      target: b,
      isHandled: true,
    })
    expect(getMenuKeyTarget({ key: 'End' }, [a, b, c], a, false, typeahead).target).toBe(c)
    expect(getMenuKeyTarget({ key: 'c' }, [a, b, c], a, true, createTypeahead())).toEqual({
      target: c,
      isHandled: true,
    })
    expect(getMenuKeyTarget({ key: 'z' }, [a, b, c], a, true, createTypeahead())).toEqual({
      target: undefined,
      isHandled: false,
    })
    expect(getMenuKeyTarget({ key: 'Tab' }, [a, b, c], a, true, typeahead)).toEqual({
      isHandled: false,
    })
  })

  it('focuses the checked row as a list opens, or its first enabled one', () => {
    const list = build(`
      <ul role="menu">
        <li role="menuitemradio" aria-disabled="true">A</li>
        <li role="menuitemradio">B</li>
        <li role="menuitemradio" aria-checked="true">C</li>
      </ul>`)
    expect(getMenuAutoFocusRow(list)?.textContent).toBe('C')
    list.lastElementChild!.removeAttribute('aria-checked')
    expect(getMenuAutoFocusRow(list)?.textContent).toBe('B')
    expect(getMenuAutoFocusRow(build('<ul role="menu"></ul>'))).toBeUndefined()
  })
})
