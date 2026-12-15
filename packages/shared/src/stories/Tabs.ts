import type { TabsOwnProps } from '../props/Tabs'
import {
  p,
  tabsAriaLabel,
  tabsAs,
  tabsBg,
  tabsColor,
  tabsFullWidth,
  tabsHasDivider,
  tabsHasVisibleScrollbar,
  tabsIsCentered,
  tabsOrientation,
  tabsOverflowBehavior,
  tabsOverflowLabel,
  tabsScrollButtons,
  tabsSelectedBg,
  tabsShouldSelectOnFocus,
  tabsShouldShowScrollButtonsOnMobile,
  tabsSize,
  tabsTextColor,
  tabsVariant,
} from './storiesArgs'

/** The controls the stories of `Tabs` show, on every platform. */
export const tabsControls: string[] = [
  'variant',
  'orientation',
  'color',
  'textColor',
  'size',
  'fullWidth',
  'isCentered',
  'shouldSelectOnFocus',
  'overflowBehavior',
  'overflowLabel',
  'scrollButtons',
  'shouldShowScrollButtonsOnMobile',
  'hasVisibleScrollbar',
  'hasDivider',
  'bg',
  'selectedBg',
  'aria-label',
  'as',
  'p',
]

/** The args of `Tabs`' stories, and of `TabList`'s, on every platform, after the catalog example's. */
export const tabsArgs = {
  variant: 'underline',
  orientation: 'horizontal',
  color: 'primary',
  size: 'md',
  fullWidth: false,
  isCentered: false,
  shouldSelectOnFocus: false,
} satisfies Partial<TabsOwnProps>

// The argTypes of the row itself, a Tabs' and a TabList's alike.
const rowArgTypes = {
  variant: tabsVariant,
  orientation: tabsOrientation,
  color: tabsColor,
  textColor: tabsTextColor,
  size: tabsSize,
  fullWidth: tabsFullWidth,
  isCentered: tabsIsCentered,
  shouldSelectOnFocus: tabsShouldSelectOnFocus,
  overflowBehavior: tabsOverflowBehavior,
  overflowLabel: tabsOverflowLabel,
  scrollButtons: tabsScrollButtons,
  shouldShowScrollButtonsOnMobile: tabsShouldShowScrollButtonsOnMobile,
  hasVisibleScrollbar: tabsHasVisibleScrollbar,
}

/** The argTypes of `Tabs`' stories, on every platform. */
export const tabsArgTypes = {
  ...rowArgTypes,
  bg: tabsBg,
  selectedBg: tabsSelectedBg,
  hasDivider: tabsHasDivider,
  'aria-label': tabsAriaLabel,
  as: tabsAs,
  p,
}

/** The controls the stories of `TabList` show, on every platform: a Tabs' but `as`. */
export const tabListControls: string[] = tabsControls.filter((control) => control !== 'as')

/** The argTypes of `TabList`'s stories, on every platform. */
export const tabListArgTypes = {
  ...rowArgTypes,
  hasDivider: tabsHasDivider,
  bg: tabsBg,
  selectedBg: tabsSelectedBg,
  'aria-label': tabsAriaLabel,
  p,
}
