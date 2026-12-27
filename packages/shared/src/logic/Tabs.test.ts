import { darkTheme } from '@gild-ui/core/theme'
import { getPanelId, getTabId } from '../dom/tabs'
import {
  assertTabContext,
  resolveTabs,
  selectThenTell,
  tabMenuRows,
  tabsContextValue,
  tabsRowLook,
  type TabsContextParts,
} from './Tabs'

describe('resolveTabs', () => {
  it('takes the defaults, a divider but for boxed and tonal, and a ground when filled', () => {
    expect(resolveTabs({}, {}, {})).toEqual({
      variant: 'underline',
      color: 'primary',
      size: 'md',
      hasDivider: true,
      selectedBg: undefined,
    })
    expect(resolveTabs({}, { variant: 'boxed' }, {})).toMatchObject({
      hasDivider: false,
      selectedBg: 'paper',
    })
    expect(resolveTabs({}, {}, { variant: 'enclosed', hasDivider: false })).toMatchObject({
      variant: 'enclosed',
      selectedBg: 'paper',
    })
    expect(resolveTabs({}, { variant: 'tonal' }, {}).hasDivider).toBe(false)
  })

  it('takes its own props, then the default props, then the theme defaults', () => {
    const theme = { defaults: { color: 'secondary' as const, size: 'lg' as const } }
    expect(resolveTabs(theme, {}, {})).toMatchObject({ color: 'secondary', size: 'lg' })
    expect(
      resolveTabs(theme, { color: 'error', selectedBg: 'default' }, { color: 'info', size: 'sm' })
    ).toMatchObject({ color: 'error', size: 'sm', selectedBg: 'default' })
  })
})

describe('tabsRowLook', () => {
  const row = {
    selectedValue: 1,
    own: {},
    color: 'primary' as const,
    size: 'md' as const,
    tabDp: {},
  }

  it("draws the line in the selected tab's color, else the row's", () => {
    const tabs = [
      { value: 0, disabled: false },
      { value: 1, disabled: false, color: 'secondary' as const },
    ]
    expect(tabsRowLook(darkTheme, tabs, row).selectedColor).toBe('secondary')
    expect(tabsRowLook(darkTheme, tabs, { ...row, selectedValue: 0 }).selectedColor).toBe('primary')
    expect(
      tabsRowLook(darkTheme, tabs, { ...row, selectedValue: 0, tabDp: { color: 'info' } })
        .selectedColor
    ).toBe('info')
  })

  it("gives the row its tallest tab's paddings, or its own size's with no tab", () => {
    const tabs = [
      { value: 0, disabled: false, size: 'sm' as const },
      { value: 1, disabled: false, size: 'lg' as const },
    ]
    expect(tabsRowLook(darkTheme, tabs, row)).toMatchObject({
      rowPaddingTop: darkTheme.sizes.lg.paddingTop,
      rowPaddingBottom: darkTheme.sizes.lg.paddingBottom,
    })
    expect(tabsRowLook(darkTheme, [], row)).toMatchObject({
      rowPaddingTop: darkTheme.sizes.md.paddingTop,
      rowPaddingBottom: darkTheme.sizes.md.paddingBottom,
    })
  })
})

describe('tabsContextValue', () => {
  const parts = { baseId: 'tabs', isLinked: false, selectedValue: 0 } as unknown as TabsContextParts

  it("makes a tab's id, and its panel's only when linked", () => {
    const value = tabsContextValue(parts)
    expect(value.selectedValue).toBe(0)
    expect(value).not.toHaveProperty('baseId')
    expect(value.getTabId(2)).toBe(getTabId('tabs', 2))
    expect(value.getPanelId(2)).toBeUndefined()
    expect(tabsContextValue({ ...parts, isLinked: true }).getPanelId(2)).toBe(getPanelId('tabs', 2))
  })
})

describe('assertTabContext', () => {
  it('passes a context, and throws without one', () => {
    expect(() => assertTabContext({ baseId: 'a' })).not.toThrow()
    expect(() => assertTabContext(null)).toThrow('A TabList must be inside a TabContext.')
  })
})

describe('selectThenTell', () => {
  it('selects, then tells onChange when it is given', () => {
    const calls: string[] = []
    selectThenTell(
      (value: number) => calls.push(`select ${value}`),
      (value) => calls.push(`change ${value}`)
    )(3)
    selectThenTell((value: number) => calls.push(`select ${value}`))(4)
    expect(calls).toEqual(['select 3', 'change 3', 'select 4'])
  })
})

describe('tabMenuRows', () => {
  const rename = { label: 'Rename' }
  const close = { label: 'Close' }

  it("is the tab's rows, or none, with no row that closes it", () => {
    const rows = [rename]
    expect(tabMenuRows(rows, undefined)).toBe(rows)
    expect(tabMenuRows(undefined, undefined)).toEqual([])
  })

  it('puts the row that closes the tab last, after a divider when it has rows of its own', () => {
    expect(tabMenuRows([rename], close)).toEqual([rename, { type: 'divider' }, close])
    expect(tabMenuRows([], close)).toEqual([close])
    expect(tabMenuRows(undefined, close)).toEqual([close])
  })
})
