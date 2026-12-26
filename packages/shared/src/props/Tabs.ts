import type { ThemeColor, ThemeSize, VariantOf, ThemeBackground } from '@gild-ui/core/theme'
import type { ComponentConfig, Theme } from '../theme/themes'
import type { PopoverPosition } from './Popover'

/** A tab's value: what it is chosen as. A `Tab` without one takes its position. */
export type TabValue = string | number

export type TabsOrientation = 'horizontal' | 'vertical'

/** What the row does when its tabs don't fit: scroll, list the rest in a menu, or nothing. */
export type TabsOverflowBehavior = 'scroll' | 'menu' | 'none'

/** When a scrolling row shows its scroll buttons. */
export type TabsScrollButtons = 'auto' | 'always' | 'never'

/** What `action` exposes. */
export interface TabsActions {
  /** Re-measures the selected tab for the indicator - after a font loads or a label changes. */
  updateIndicator: () => void
  /** Re-reads whether the tabs overflow - for the scroll buttons, or which tabs go to the menu. */
  updateOverflow: () => void
}

/** The resolved props Tabs' styled elements receive - what `ownerState` exposes. */
export interface TabsOwnerState {
  variant?: TabsVariant
  color?: ThemeColor
  size?: ThemeSize
  orientation?: 'horizontal' | 'vertical'
  fullWidth?: boolean
  hasDivider?: boolean
  selectedBg?: keyof ThemeBackground
}

/** Tabs' look values - augment to register new ones (then style them via `variants`). */
interface TabsVariants {
  underline: true
  boxed: true
  enclosed: true
  tonal: true
}

/** Tabs' looks: the built-in ones, those added through `TabsVariants`, and those a registered theme defines. */
export type TabsVariant = keyof TabsVariants | VariantOf<'Tabs'>

/** The slots of Tabs a theme can style with `styleOverrides`. */
export type TabsSlot =
  | 'root'
  | 'list'
  | 'indicator'
  | 'startContent'
  | 'endContent'
  | 'scrollButton'
  | 'overflowButton'
  | 'overflowClose'

/** What `theme.components.Tabs` takes. */
export type TabsThemeConfig = ComponentConfig<TabsOwnerState, TabsSlot>

/**
 * The selection a `Tabs` and a `TabContext` share: the selected value, controlled or at first. Each
 * platform adds its `onChange` (Vue: `v-model` and the `change` emit).
 */
export interface TabsValueOwnProps {
  /** The selected tab's value - `null` for none. Controlled with `onChange`. */
  value?: TabValue | null
  /** The selected tab's value at first, when uncontrolled. */
  defaultValue?: TabValue | null
}

/**
 * Tabs' own props. Each platform adds the tabs (`children`, the default slot), the row's own content
 * (`startContent`, `endContent`), the callbacks, `slots`, `action`, `className`, `style`, `slotProps`
 * and the space props.
 */
export interface TabsOwnProps extends TabsValueOwnProps {
  /**
   * Gives each closable tab a Close row, named by its `closeLabel`, at the end of its menu (after a
   * divider when it has `contextMenuItems`; a tab with none gets a menu of the Close row alone): a
   * keyboard or screen-reader user closes the tab with Shift+F10 -> Close, and in the overflow menu from
   * its row's submenu. The close button stays the pointer's either way - hidden from assistive
   * technology, out of the tab order, as a tablist owns tabs alone - and Delete still closes the
   * focused tab. Default: `false`.
   */
  shouldAnnounceClose?: boolean
  /** `'nav'` makes it a navigation of links or buttons (`aria-current="page"`) rather than a `tablist`. Default: `'div'`. */
  as?: 'div' | 'nav'
  /** Default: `'horizontal'`. */
  orientation?: TabsOrientation
  /** The look: an indicator under the selected tab, the selected tab boxed, or `'tonal'` - the tabs in a rounded container, the selected one a tinted pill. Default: `'underline'`, overridable via `theme.components.Tabs.defaultProps`. */
  variant?: TabsVariant
  /** The indicator's or outline's color - resolves to `theme.palette[color]`. Default: `'primary'`. */
  color?: keyof Theme['palette']
  /** The labels' color - resolves against `theme.text`. Default: `'primary'`. */
  textColor?: keyof Theme['text']
  /** Density token - resolves against `theme.sizes`. Default: `'md'`. */
  size?: keyof Theme['sizes']
  /** The tabs share the row's width equally. Default: `false`. */
  fullWidth?: boolean
  /** The tabs sit in the middle of the row. Default: `false`. */
  isCentered?: boolean
  /** Moving focus with the arrow keys selects as it goes. Default: `false` - Enter or Space selects. */
  shouldSelectOnFocus?: boolean
  /** What the row does when its tabs don't fit: `'scroll'` - it scrolls, with scroll buttons; `'menu'` - it shows the tabs that fit whole and lists the rest in a menu. Default: `'none'`. */
  overflowBehavior?: TabsOverflowBehavior
  /** With `overflowBehavior="menu"`: names the button that opens the menu of the tabs that don't fit ("More tabs"). */
  overflowLabel?: string
  /** With `overflowBehavior="scroll"`: `'auto'` shows them while the tabs overflow, each only while tabs are out of view its way; `'always'` keeps both, disabled at an end; `'never'` hides them. Default: `'auto'`. */
  scrollButtons?: TabsScrollButtons
  /** Show the scroll buttons on narrow screens too, where swiping does the job. Default: `false`. */
  shouldShowScrollButtonsOnMobile?: boolean
  /** Show the list's scrollbar. Default: `false`. */
  hasVisibleScrollbar?: boolean
  /**
   * A line along the row's foot (a column's end side), under its own content too. In the
   * enclosed look it runs round the selected tab. Default: `true`, but `false` in the boxed look.
   */
  hasDivider?: boolean
  /** The tab strip's ground - resolves against `theme.background`. */
  bg?: keyof Theme['background']
  /**
   * The selected tab's ground - resolves against `theme.background`. Give its `TabPanel` the same
   * `bg` and the two read as one. Default: `'paper'` in the boxed look, and in the enclosed look
   * without a divider; none otherwise.
   */
  selectedBg?: keyof Theme['background']
  /** Names the `tablist` - or the `nav`, in a navigation. Every `aria-*` and `data-*` goes there too. */
  'aria-label'?: string
  'aria-labelledby'?: string
  /** The id of the `tablist` - or of the `nav`, in a navigation. */
  id?: string
}

/** The look a row and each of its tabs both take - a tab's own value wins, as a table cell's does. */
export interface TabRowProps {
  color?: keyof Theme['palette']
  textColor?: keyof Theme['text']
  size?: keyof Theme['sizes']
  selectedBg?: keyof Theme['background']
}

/** A tab's menu, asked of its row: its rows, its name, and where it opens. */
export interface TabContextMenuRequest<Items> {
  /** The rows: the tab's `contextMenuItems`. */
  items: Items
  /** Names the menu: the tab's `contextMenuLabel`. */
  label?: string
  /** Where it opens: a point of the window (client coordinates, as Popover's). */
  point: PopoverPosition
}

/** What a `Tab` reads from the `Tabs` it sits in. `Items` are a platform's rows of a menu. */
export interface TabsContextValue<Items = unknown> {
  selectedValue: TabValue | null
  /** The one tab in the page's tab order - the selected tab, or the first enabled one. */
  focusableValue: TabValue | null
  select: (value: TabValue) => void
  /** Asked to close a closable tab. */
  onTabClose?: (value: TabValue) => void
  /** A closable tab's menu ends with a Close row, named by its `closeLabel`. */
  shouldAnnounceClose: boolean
  /**
   * Opens a tab's menu. The row draws it after its list of tabs, never inside it: a `tablist` owns
   * tabs alone.
   */
  openContextMenu: (request: TabContextMenuRequest<Items>) => void
  getTabId: (value: TabValue) => string
  /** The id of the tab's panel - none when these tabs aren't linked to a `TabContext`. */
  getPanelId: (value: TabValue) => string | undefined
  /** A navigation of links or buttons (`aria-current`), not a `tablist` (`aria-selected`). */
  isNavigation: boolean
  isVertical: boolean
  variant: TabsVariant
  color: keyof Theme['palette']
  textColor?: keyof Theme['text']
  size: keyof Theme['sizes']
  fullWidth: boolean
  /** The row has a divider - an enclosed tab draws its own stretch of it. */
  hasDivider: boolean
  /** The selected tab's ground, a `theme.background` key - none when it has none. */
  selectedBg?: keyof Theme['background']
  /** The selected tab's color - the row's line (indicator, enclosed divider) is drawn in it. */
  selectedColor: keyof Theme['palette']
  /** The row's tallest top and bottom padding, which every tab of a horizontal row takes. */
  rowPaddingTop: Theme['sizes'][keyof Theme['sizes']]['paddingTop']
  rowPaddingBottom: Theme['sizes'][keyof Theme['sizes']]['paddingBottom']
  /** What was set on the row itself - it beats the theme's defaults for every tab. */
  rowProps: TabRowProps
  shouldSelectOnFocus: boolean
  /** The scroll buttons show on narrow screens too. */
  shouldShowScrollButtonsOnMobile: boolean
}

/** What a `TabContext` gives its `Tabs` and `TabPanel`s. */
export interface TabsValueContextValue {
  value: TabValue | null
  select: (value: TabValue) => void
  /** Ties a `Tabs`' tabs to the `TabPanel`s beside it. */
  baseId: string
}

/** Set by a `TabList`: the id base its `TabContext` shares with the `TabPanel`s. */
export interface TabListContextValue {
  baseId: string
}
