import { alpha } from '@umber-style/core'
import { createShouldForwardProp, props } from './shouldForwardProp'
import { get } from '@soroush.tech/styled-system'
import { getSurfaceRadius } from '@gild-ui/core/utils'
import type { IconName } from '../props/Icon'
import type { AlertOwnerState, AlertOwnProps, AlertSeverity, AlertVariant } from '../props/Alert'
import type { StyleTheme, Theme } from '../theme/themes'

/** The icon of each severity. */
export const ALERT_SEVERITY_ICONS = {
  success: 'check_circle',
  info: 'info',
  warning: 'warning',
  error: 'error',
} satisfies Record<AlertSeverity, IconName>

/** The look of an Alert, each prop resolved: the prop, the theme's default, then the built-in one. */
export interface ResolvedAlert {
  severity: AlertSeverity
  variant: AlertVariant
  closeLabel: string | undefined
  role: 'alert' | 'status'
  borderRadius: keyof Theme['radii'] | undefined
}

/** The props of an Alert, each the one given, else `theme.components.Alert.defaultProps`'s, else the built-in default. */
export const resolveAlert = (
  given: Pick<AlertOwnProps, keyof AlertOwnerState>,
  defaults: AlertOwnerState
): ResolvedAlert => ({
  severity: given.severity ?? defaults.severity ?? 'info',
  variant: given.variant ?? defaults.variant ?? 'standard',
  closeLabel: given.closeLabel ?? defaults.closeLabel,
  role: given.role ?? defaults.role ?? 'alert',
  borderRadius: given.borderRadius ?? defaults.borderRadius,
})

export const alertShouldForwardProp = createShouldForwardProp([
  ...props,
  'severity',
  'variant',
  'borderRadius',
])

export const alertIconShouldForwardProp = createShouldForwardProp(['severity', 'variant'])

/** What the styles of the root and the icon read. */
export interface AlertStyleProps {
  theme: StyleTheme
  severity: AlertSeverity
  variant: AlertVariant
  borderRadius?: keyof Theme['radii']
}

/** The root: a row of the icon, the message and the action, in the severity's colors. */
export const alertRootStyles = ({ theme, severity, variant, borderRadius }: AlertStyleProps) => {
  const palette = get(theme, `palette.${severity}`)
  const text = get(theme, 'text.initial')
  return {
    display: 'flex',
    alignItems: 'flex-start',
    gap: theme.space[2],
    boxSizing: 'border-box',
    padding: `${theme.space[1]} ${theme.space[2]}`,
    borderRadius: getSurfaceRadius(theme, borderRadius),
    fontFamily: get(theme, 'fonts.body'),
    fontSize: theme.fontSizes[1],
    lineHeight: get(theme, 'lineHeights.base'),
    ...(variant === 'contained' && {
      backgroundColor: palette.main,
      color: palette.contrastText,
    }),
    // Tinted and outlined read as the theme's own text, so their contrast is the theme's.
    ...(variant === 'standard' && {
      backgroundColor: alpha(palette.main, 0.15),
      color: text,
    }),
    ...(variant === 'outlined' && {
      backgroundColor: 'transparent',
      color: text,
      border: `${theme.borderWidths.thin} solid ${palette.main}`,
    }),
  } as const
}

/** The icon: the severity's color, but on a filled alert, where it is the text's. */
export const alertIconStyles = ({ theme, severity, variant }: AlertStyleProps) =>
  ({
    display: 'inline-flex',
    flexShrink: 0,
    padding: `${theme.space[1]} 0`,
    fontSize: '1.25em',
    color: variant === 'contained' ? 'inherit' : get(theme, `palette.${severity}.main`),
  }) as const

/** The message: the room left, the title and the text. */
export const alertMessageStyles = ({ theme }: { theme: StyleTheme }) => ({
  flex: 1,
  minWidth: 0,
  padding: `${theme.space[1]} 0`,
})

/** The action: a row at the end of the alert. */
export const alertActionStyles = ({ theme }: { theme: StyleTheme }) =>
  ({
    display: 'flex',
    alignItems: 'center',
    flexShrink: 0,
    gap: theme.space[1],
    marginInlineStart: 'auto',
    paddingInlineStart: theme.space[2],
  }) as const

/** The close control: a round button of no look of its own, in the alert's text color. */
export const alertCloseStyles = ({ theme }: { theme: StyleTheme }) => ({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  margin: 0,
  padding: theme.space[1],
  border: 0,
  borderRadius: '50%',
  background: 'none',
  color: 'inherit',
  opacity: 0.8,
  cursor: 'pointer',
  '&:hover': { opacity: 1 },
  '&:focus-visible': {
    outline: `${theme.borderWidths.base} solid ${get(theme, 'palette.primary.main')}`,
  },
})
