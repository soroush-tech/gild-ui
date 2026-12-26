import { themeDefault } from '@gild-ui/core/theme'
import { getLargestSpace, getPanelId, getTabId, type TabEntry } from '../dom/tabs'
import type { TabOwnerState } from '../props/Tab'
import type { TabsContextValue, TabsOwnerState } from '../props/Tabs'
import type { Theme } from '../theme/themes'

type TabsLook = Pick<TabsOwnerState, 'variant' | 'color' | 'size' | 'hasDivider' | 'selectedBg'>

/** The look of a row of tabs: each part its own prop, else the theme's default prop, else the default. */
export function resolveTabs(
  theme: Parameters<typeof themeDefault>[0],
  own: TabsLook,
  dp: TabsLook
) {
  const variant = own.variant ?? dp.variant ?? 'underline'
  const hasDivider = own.hasDivider ?? dp.hasDivider ?? (variant !== 'boxed' && variant !== 'tonal')
  // A boxed tab, and an enclosed one with no divider to outline it, stands out by its ground.
  const isFilled = variant === 'boxed' || (variant === 'enclosed' && !hasDivider)
  return {
    variant,
    color: own.color ?? dp.color ?? themeDefault(theme, 'color', 'primary'),
    size: own.size ?? dp.size ?? themeDefault(theme, 'size', 'md'),
    hasDivider,
    selectedBg: own.selectedBg ?? dp.selectedBg ?? (isFilled ? 'paper' : undefined),
  }
}

/**
 * The row's line color and paddings. The line - the indicator, the enclosed divider and every piece
 * that draws it - is in the selected tab's color, so it stays one line when that tab has a color of
 * its own. A row's tabs share its tallest top and bottom padding - a tab's own size sets its type and
 * its sides - so a smaller tab, stretched to the row's height, keeps its label on the others' line.
 */
export function tabsRowLook(
  theme: Pick<Theme, 'sizes'>,
  tabs: readonly TabEntry[],
  row: {
    selectedValue: TabsContextValue['selectedValue']
    /** The row's own color and size props, which beat the theme's for every tab. */
    own: Pick<TabsOwnerState, 'color' | 'size'>
    /** The resolved color and size of the row. */
    color: TabsContextValue['color']
    size: TabsContextValue['size']
    tabDp: Pick<TabOwnerState, 'color' | 'size'>
  }
) {
  const { selectedValue, own, color, size, tabDp } = row
  const selectedTab = tabs.find((tab) => tab.value === selectedValue)
  const tabSizes = tabs.map((tab) => theme.sizes[tab.size ?? own.size ?? tabDp.size ?? size])
  return {
    selectedColor: selectedTab?.color ?? own.color ?? tabDp.color ?? color,
    rowPaddingTop:
      getLargestSpace(tabSizes.map((tabSize) => tabSize.paddingTop)) ??
      theme.sizes[size].paddingTop,
    rowPaddingBottom:
      getLargestSpace(tabSizes.map((tabSize) => tabSize.paddingBottom)) ??
      theme.sizes[size].paddingBottom,
  }
}

/** What `tabsContextValue` makes the value of `TabsContext` from. */
export type TabsContextParts<Items = unknown> = Omit<
  TabsContextValue<Items>,
  'getTabId' | 'getPanelId'
> & {
  baseId: string
  /** The tabs are a `TabList`'s, linked to the panels of its `TabContext`. */
  isLinked: boolean
}

/**
 * The value of `TabsContext`: its parts, and the ids of a tab and its panel made from `baseId`. Only
 * a `TabList`'s `TabContext` holds panels: without one, there is no panel to point at.
 */
export function tabsContextValue<Items>({
  baseId,
  isLinked,
  ...parts
}: TabsContextParts<Items>): TabsContextValue<Items> {
  return {
    ...parts,
    getTabId: (value) => getTabId(baseId, value),
    getPanelId: (value) => (isLinked ? getPanelId(baseId, value) : undefined),
  }
}

/** A `TabList` is in a `TabContext` - one with none is a mistake, so it says so. */
export function assertTabContext<Context>(context: Context | null): asserts context is Context {
  if (!context) throw new Error('A TabList must be inside a TabContext.')
}

/** A `TabList`'s choice of a tab: its `TabContext` selects it, then `onChange` is told. */
export const selectThenTell =
  <Value>(select: (value: Value) => void, onChange?: (value: Value) => void) =>
  (next: Value) => {
    select(next)
    onChange?.(next)
  }

/** A divider of a menu's rows. */
interface MenuDividerRow {
  type: 'divider'
}

/**
 * A tab's menu: its own rows (`contextMenuItems`), then `close` - the row that closes it, with
 * `shouldAnnounceClose` on a closable tab - last, after a divider when the tab has rows of its own. Its
 * close button is the pointer's alone: this row is how a screen reader closes the tab by name.
 */
export const tabMenuRows = <Row>(
  rows: readonly (Row | MenuDividerRow)[] | undefined,
  close: Row | undefined
): readonly (Row | MenuDividerRow)[] => {
  const own = rows ?? []
  if (close === undefined) return own
  return own.length === 0 ? [close] : [...own, { type: 'divider' }, close]
}
