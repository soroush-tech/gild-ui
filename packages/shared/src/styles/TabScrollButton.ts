import { get } from '@soroush.tech/styled-system'
import { createShouldForwardProp } from './shouldForwardProp'
import type { IconName } from '../icons/icons'
import type { TabScrollDirection } from '../props/TabScrollButton'
import type { TabsOrientation } from '../props/Tabs'
import type { TabsDirection } from './Tabs'
import type { StyleTheme, Theme } from '../theme/themes'

/** What the button's styles read. */
export interface TabScrollButtonStyleProps {
  isVertical: boolean
  textColor: keyof Theme['text']
  isHidden: boolean
  shouldShowOnMobile: boolean
  /** Its stretch of an enclosed row's divider, made by the component. */
  divider: object
}

/** The button keeps its own props to itself. */
export const tabScrollButtonShouldForwardProp = createShouldForwardProp([
  'isVertical',
  'textColor',
  'isHidden',
  'shouldShowOnMobile',
  'divider',
])

/** The chevron of each orientation and direction: an icon name, pointing the way it scrolls. */
export const TAB_SCROLL_CHEVRONS: Record<TabsOrientation, Record<TabScrollDirection, IconName>> = {
  horizontal: { start: 'chevron_left', end: 'chevron_right' },
  vertical: { start: 'expand_less', end: 'expand_more' },
}

/** A scroll button of a row of tabs: a strip beside it as wide as an icon, or across a column. */
export const tabScrollButtonStyles =
  ({ dir }: Pick<TabsDirection, 'dir'>) =>
  ({
    theme,
    isVertical,
    textColor,
    isHidden,
    shouldShowOnMobile,
    divider,
  }: TabScrollButtonStyleProps & { theme: StyleTheme }) => ({
    ...divider,
    appearance: 'none' as const,
    display: 'grid',
    placeItems: 'center',
    flexShrink: 0,
    alignSelf: 'stretch',
    // Beside a row, a column as wide as an icon; above and below a column, a strip across it as tall
    // as a tab - never as tall as the column is wide.
    ...(isVertical ? { minHeight: theme.space[5] } : { minWidth: theme.icon.lg }),
    padding: 0,
    border: 'none',
    backgroundColor: 'transparent',
    color: get(theme, `text.${textColor}`),
    cursor: 'pointer',
    visibility: isHidden ? ('hidden' as const) : ('visible' as const),
    '&:disabled': { color: get(theme, 'text.disabled'), cursor: 'default' },
    // The chevron points the way the row scrolls.
    ...(!isVertical && { '& svg': { transform: dir({ rtl: 'scaleX(-1)' }) } }),
    // Where swiping does the job, the buttons give their room to the tabs.
    ...(!shouldShowOnMobile && { [theme.breakpoints.down('sm')]: { display: 'none' } }),
  })
