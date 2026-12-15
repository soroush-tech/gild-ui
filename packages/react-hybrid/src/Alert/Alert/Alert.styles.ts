import type { AlertSeverity, AlertVariant } from '@gild-ui/shared/props/Alert'
import type { Theme } from '@gild-ui/shared/theme/themes'
import { themeDefault } from '@gild-ui/core/theme'
import {
  alpha,
  multiply,
  type SharedStyleFunction,
  type SharedStyleObject,
  type StyleTheme,
} from '../../engine/styleEngine'
import { focusRing, namesStates, onState } from '../../style/states'

/** What the styles of the root and the icon read: the look the component resolved. */
export interface AlertStyleProps {
  severity: AlertSeverity
  variant: AlertVariant
  borderRadius?: keyof Theme['radii']
}

type AlertStyle = SharedStyleFunction<StyleTheme, AlertStyleProps>

/** The text of an alert: the severity's `contrastText` filled; else the theme's text, so its contrast is the theme's. */
export const alertTone = (
  theme: Pick<Theme, 'palette' | 'text'>,
  severity: AlertSeverity,
  variant: AlertVariant
): string => (variant === 'contained' ? theme.palette[severity].contrastText : theme.text.initial)

/** The colour of the icon: the severity's `main`, or the alert's text on a filled alert. */
export const alertIconTone = (
  theme: Pick<Theme, 'palette' | 'text'>,
  severity: AlertSeverity,
  variant: AlertVariant
): string =>
  variant === 'contained' ? theme.palette[severity].contrastText : theme.palette[severity].main

/**
 * The root: a row of the icon, the message and the action, in the severity's colours. On the web it sets
 * the type its texts inherit; a phone's take it from the alert's `TextScope`.
 */
export const alertRootStyles: AlertStyle = ({ theme, severity, variant, borderRadius }) => {
  const { main } = theme.palette[severity]
  return {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: theme.space[2],
    paddingTop: theme.space[1],
    paddingBottom: theme.space[1],
    paddingLeft: theme.space[2],
    paddingRight: theme.space[2],
    borderRadius: theme.radii[borderRadius ?? themeDefault(theme, 'surfaceRadius', 'sq')],
    ...(variant === 'contained' && { backgroundColor: main }),
    ...(variant === 'standard' && { backgroundColor: alpha(main, 0.15) }),
    ...(variant === 'outlined' && {
      backgroundColor: 'transparent',
      borderWidth: theme.borderWidths.thin,
      borderStyle: 'solid',
      borderColor: main,
    }),
    web: {
      boxSizing: 'border-box',
      color: alertTone(theme, severity, variant),
      fontFamily: theme.fonts.body,
      fontSize: theme.fontSizes[1],
      lineHeight: theme.lineHeights.base,
    },
  }
}

/** The icon: a quarter larger than the text, in its colour (`alertIconTone`) on the web, which its icon inherits. */
export const alertIconStyles: AlertStyle = ({ theme, severity, variant }) => ({
  flexShrink: 0,
  paddingTop: theme.space[1],
  paddingBottom: theme.space[1],
  web: {
    display: 'inline-flex',
    fontSize: multiply(theme.fontSizes[1], 1.25),
    color: alertIconTone(theme, severity, variant),
  },
})

/** The message: the room left, the title and the text. */
export const alertMessageStyles: SharedStyleFunction<StyleTheme, object> = ({ theme }) => ({
  flexGrow: 1,
  flexShrink: 1,
  flexBasis: 0,
  minWidth: 0,
  paddingTop: theme.space[1],
  paddingBottom: theme.space[1],
})

/** The action: a row at the end of the alert. */
export const alertActionStyles: SharedStyleFunction<StyleTheme, object> = ({ theme }) => ({
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  flexShrink: 0,
  gap: theme.space[1],
  marginInlineStart: 'auto',
  paddingInlineStart: theme.space[2],
})

/** The close control at rest: a round button of no look of its own, in the alert's text colour. */
const closeBase: SharedStyleObject = {
  alignItems: 'center',
  justifyContent: 'center',
  opacity: 0.8,
  cursor: 'pointer',
  ...onState('hovered', { opacity: 1 }),
  ...onState('pressed', { opacity: 1 }),
  ...namesStates('focused'),
  web: {
    display: 'inline-flex',
    margin: 0,
    borderWidth: 0,
    borderRadius: '50%',
    background: 'none',
    color: 'inherit',
  },
  native: { borderRadius: 9999 },
}

/** The close control's padding and the keyboard's ring. */
const closeLook: SharedStyleFunction<StyleTheme, object> = ({ theme }) => ({
  paddingTop: theme.space[1],
  paddingBottom: theme.space[1],
  paddingLeft: theme.space[1],
  paddingRight: theme.space[1],
  ...focusRing(theme.palette.primary.main, 0),
})

/** The styles of the close control, in the order they are written. */
export const alertCloseStyles = [closeBase, closeLook] as const
