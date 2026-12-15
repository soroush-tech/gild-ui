import { menuRows } from './MenuItems'

describe('menuRows', () => {
  it('keys a row by its value, else its place, and a divider by its place among the dividers', () => {
    const divider = { type: 'divider' as const }
    expect(
      menuRows([{ value: 'one', label: 'One', disabled: true }, divider, { label: 'Two' }, divider])
    ).toEqual([
      { key: 'one', row: { value: 'one', disabled: true }, label: 'One', submenu: undefined },
      { key: 'divider-1', row: null },
      { key: 'row-2', row: {}, label: 'Two', submenu: undefined },
      { key: 'divider-2', row: null },
    ])
  })

  it('keeps a submenu, and makes an empty one null', () => {
    const submenu = [{ label: 'Inner' }]
    const [full, empty, none] = menuRows([
      { label: 'Full', submenu },
      { label: 'Empty', submenu: [] },
      { label: 'None', submenu: null },
    ])
    expect(full.submenu).toBe(submenu)
    expect(empty.submenu).toBeNull()
    expect(none.submenu).toBeNull()
  })
})
