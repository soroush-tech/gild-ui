import { dir } from '@umber-style/rtl'
import { TOUCH_TARGET } from '@gild-ui/shared/hybrid/touch'
import type { Theme } from '@gild-ui/shared/theme/themes'
import {
  at,
  negate,
  state,
  type SharedStyleFunction,
  type SharedStyleObject,
  type StyleTheme,
} from '#src/engine/styleEngine'
import { namesStates } from '#src/style/states'

/** What the button's styles read. */
export interface TabScrollButtonStyleProps {
  isVertical: boolean
  textColor: keyof Theme['text']
  isHidden: boolean
  shouldShowOnMobile: boolean
  /** The colour of its stretch of an enclosed row's divider; none outside such a row. */
  line?: string
}

/**
 * Its stretch of an enclosed row's divider, in its own colour: its border on the divider's side, laid
 * over the row's line (the row draws its line as its border, which the button reaches by as much).
 */
const stretchOf = (theme: StyleTheme, isVertical: boolean, line: string): SharedStyleObject => {
  const thin = theme.borderWidths.thin
  if (!isVertical)
    return {
      borderStyle: 'solid',
      borderTopWidth: 0,
      borderLeftWidth: 0,
      borderRightWidth: 0,
      borderBottomWidth: thin,
      borderBottomColor: line,
      marginBottom: negate(thin),
    }
  return {
    borderStyle: 'solid',
    borderTopWidth: 0,
    borderBottomWidth: 0,
    web: {
      borderInlineStartWidth: 0,
      borderInlineEndWidth: thin,
      borderInlineEndColor: line,
      marginInlineEnd: negate(thin),
    },
    native: {
      borderStartWidth: 0,
      borderEndWidth: thin,
      borderEndColor: line,
      marginEnd: negate(thin),
    },
  }
}

/**
 * A scroll button of a row of tabs: a strip beside it as wide as an icon, or across a column as tall as
 * a tab. Hidden, it keeps its room. Where swiping does the job - a narrow window, and a phone - it
 * gives its room to the tabs unless asked to show. On a phone it is a fingertip along the row, and its
 * `hitSlop` makes it one across.
 */
const tabScrollButtonLook: SharedStyleFunction<StyleTheme, TabScrollButtonStyleProps> = ({
  theme,
  isVertical,
  textColor,
  isHidden,
  shouldShowOnMobile,
}) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  alignSelf: 'stretch',
  ...(isVertical ? { minHeight: theme.space[5] } : { minWidth: theme.icon.lg }),
  paddingTop: 0,
  paddingBottom: 0,
  paddingLeft: 0,
  paddingRight: 0,
  backgroundColor: 'transparent',
  cursor: 'pointer',
  web: {
    appearance: 'none',
    borderStyle: 'none',
    color: theme.text[textColor],
    visibility: isHidden ? 'hidden' : 'visible',
    ...at(state('disabled'), { color: theme.text.disabled, cursor: 'default' }),
    ...(!shouldShowOnMobile && { [theme.breakpoints.down('sm')]: { display: 'none' } }),
  },
  native: {
    ...(isVertical ? { minHeight: TOUCH_TARGET } : { minWidth: TOUCH_TARGET }),
    opacity: isHidden ? 0 : 1,
    ...at(state('pressed'), { opacity: isHidden ? 0 : 0.6 }),
    ...(!shouldShowOnMobile && { display: 'none' }),
  },
})

/** Its stretch of an enclosed row's divider, after its look: its border on the divider's side. */
const tabScrollButtonStretch: SharedStyleFunction<StyleTheme, TabScrollButtonStyleProps> = ({
  theme,
  isVertical,
  line,
}) => (line === undefined ? {} : stretchOf(theme, isVertical, line))

/** The styles of the button, in the order they are written. */
export const tabScrollButtonStyles = [
  namesStates('pressed'),
  tabScrollButtonLook,
  tabScrollButtonStretch,
] as const

/** What the chevron reads. */
export interface TabScrollChevronStyleProps {
  isVertical: boolean
}

/** The chevron of a row points the way it scrolls: mirrored right to left. A column's points up and down. */
export const tabScrollChevronStyles: SharedStyleFunction<
  StyleTheme,
  TabScrollChevronStyleProps
> = ({ isVertical }): SharedStyleObject => ({
  display: 'flex',
  ...(!isVertical && { transform: dir({ rtl: 'scaleX(-1)' }) }),
})
