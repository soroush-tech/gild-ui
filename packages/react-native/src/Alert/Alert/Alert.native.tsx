import type { PressableProps } from 'react-native'
import { useMemo, type ReactNode } from 'react'
import { at, state } from '@umber-style/react-native'
import { space } from '@soroush.tech/styled-system'
import { getSurfaceRadius } from '@gild-ui/core/utils'
import { lengthInPoints } from '@gild-ui/shared/hybrid/theme'
import { touchSlop } from '@gild-ui/shared/hybrid/touch'
import type { AlertSeverity, AlertVariant } from '@gild-ui/shared/props/Alert'
import {
  ALERT_SEVERITY_ICONS,
  alertIconShouldForwardProp,
  alertShouldForwardProp,
  resolveAlert,
} from '@gild-ui/shared/styles/Alert'
import type { StyleTheme, Theme } from '@gild-ui/shared/theme/themes'
import { mergeOverrides } from '#src/platform/overrides'
import { inTextRuns } from '#src/platform/textRuns'
import { alpha, styled } from '@gild-ui/react-core/style/styled'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import { useDefaultProps } from '@gild-ui/react-core/theme/hooks/useDefaultProps'
import type { AlertProps } from '@gild-ui/react-core/Alert/Alert/Alert.types'
import { AlertToneContext, type AlertTone } from '../AlertContext'
import { Glyph } from '../Glyph'

// The phone's Alert, over the same props as the web's: a row of the platform `View` - the icon, the
// message and the action - in the colors of its severity. A phone's text takes its color only from a
// text around it, so the text of the alert is handed to its parts: a string of the message or of the
// action is drawn as a `Text` in it, and an `AlertTitle` reads it. The icons are drawn in that color,
// the severity's for the icon of a tinted or outlined alert. `role` is the platform's, and the alert
// is a live region: assertive for `'alert'`, polite for `'status'`.

interface RootStyle {
  theme: StyleTheme
  severity: AlertSeverity
  variant: AlertVariant
  borderRadius?: keyof Theme['radii']
}

const AlertRoot = styled('div', {
  name: 'Alert',
  label: 'Alert',
  shouldForwardProp: alertShouldForwardProp,
  systemProps: [space],
})<Omit<RootStyle, 'theme'>>(({ theme, severity, variant, borderRadius }: RootStyle) => {
  const palette = theme.palette[severity]
  return {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: theme.space[2],
    paddingVertical: theme.space[1],
    paddingHorizontal: theme.space[2],
    borderRadius: getSurfaceRadius(theme, borderRadius),
    ...(variant === 'contained' && { backgroundColor: palette.main }),
    ...(variant === 'standard' && { backgroundColor: alpha(palette.main, 0.15) }),
    ...(variant === 'outlined' && {
      backgroundColor: 'transparent',
      borderWidth: theme.borderWidths.thin,
      borderStyle: 'solid',
      borderColor: palette.main,
    }),
  }
})

const AlertIcon = styled('div', {
  name: 'Alert',
  slot: 'icon',
  label: 'AlertIcon',
  shouldForwardProp: alertIconShouldForwardProp,
})(({ theme }: { theme: StyleTheme }) => ({ flexShrink: 0, paddingVertical: theme.space[1] }))

const AlertMessage = styled('div', {
  name: 'Alert',
  slot: 'message',
  label: 'AlertMessage',
})(({ theme }: { theme: StyleTheme }) => ({
  flex: 1,
  minWidth: 0,
  paddingVertical: theme.space[1],
}))

const AlertAction = styled('div', {
  name: 'Alert',
  slot: 'action',
  label: 'AlertAction',
})(({ theme }: { theme: StyleTheme }) => ({
  flexDirection: 'row',
  alignItems: 'center',
  flexShrink: 0,
  gap: theme.space[1],
  marginStart: 'auto',
  paddingStart: theme.space[2],
}))

const AlertClose = styled('button', {
  name: 'Alert',
  slot: 'closeButton',
  label: 'AlertCloseButton',
})<Pick<PressableProps, 'hitSlop'>>(({ theme }: { theme: StyleTheme }) => ({
  alignItems: 'center',
  justifyContent: 'center',
  padding: theme.space[1],
  borderRadius: 9999,
  opacity: 0.8,
  ...at(state('pressed'), { opacity: 1 }),
}))

// A text of the alert: a string of the message or of the action.
const AlertText = styled('span', {
  label: 'AlertText',
  shouldForwardProp: (prop) => prop !== 'tone',
})(({ tone }: { tone: AlertTone }) => ({
  color: tone.color,
  fontSize: tone.fontSize,
  lineHeight: tone.lineHeight,
}))

/**
 * The content of a part, each run of its text drawn as one text of the alert: a phone's view holds no
 * bare string, and a text for each string would stack `A {variant} alert.` in lines.
 */
const toText = (content: ReactNode, tone: AlertTone) =>
  inTextRuns(content, (text, key) => (
    <AlertText key={key} tone={tone}>
      {text}
    </AlertText>
  ))

/**
 * @description An inline message with a severity: an icon, the message, an optional `AlertTitle`,
 * an action and a close control. `role="alert"` is announced at once, `"status"` politely. Tinted
 * and outlined, its text is the theme's text, so its contrast is the theme's; filled, it is the
 * severity color's `contrastText`.
 */
export function Alert({
  children,
  severity: severityProp,
  variant: variantProp,
  icon,
  action,
  onClose,
  closeLabel: closeLabelProp,
  role: roleProp,
  borderRadius: borderRadiusProp,
  className,
  style,
  slotProps,
  'data-testid': dataTestid,
  ...spaceProps
}: Readonly<AlertProps>) {
  const theme = useTheme()
  const dp = useDefaultProps('Alert')
  const { severity, variant, closeLabel, role, borderRadius } = resolveAlert(
    {
      severity: severityProp,
      variant: variantProp,
      closeLabel: closeLabelProp,
      role: roleProp,
      borderRadius: borderRadiusProp,
    },
    dp
  )
  const palette = theme.palette[severity]
  const fontSize = lengthInPoints(theme.fontSizes[1])
  const tone = useMemo<AlertTone>(
    () => ({
      color: variant === 'contained' ? palette.contrastText : theme.text.initial,
      fontSize,
      lineHeight: fontSize * theme.lineHeights.base,
    }),
    [variant, palette, fontSize, theme]
  )
  const hasAction = action !== undefined || onClose !== undefined

  return (
    <AlertToneContext.Provider value={tone}>
      <AlertRoot
        {...mergeOverrides(slotProps?.root, { style, className })}
        role={role}
        aria-live={role === 'alert' ? 'assertive' : 'polite'}
        severity={severity}
        variant={variant}
        borderRadius={borderRadius}
        data-testid={dataTestid}
        {...spaceProps}
      >
        {icon !== false && (
          <AlertIcon {...mergeOverrides(slotProps?.icon)} aria-hidden>
            {icon ?? (
              <Glyph
                name={ALERT_SEVERITY_ICONS[severity]}
                size={fontSize * 1.25}
                color={variant === 'contained' ? tone.color : palette.main}
              />
            )}
          </AlertIcon>
        )}
        <AlertMessage {...mergeOverrides(slotProps?.message)}>
          {toText(children, tone)}
        </AlertMessage>
        {hasAction && (
          <AlertAction {...mergeOverrides(slotProps?.action)}>
            {toText(action, tone)}
            {onClose && (
              <AlertClose
                {...mergeOverrides(slotProps?.closeButton)}
                role="button"
                aria-label={closeLabel}
                // Its glyph and its padding: the press is felt round them, a fingertip each way.
                hitSlop={touchSlop(fontSize + 2 * lengthInPoints(theme.space[1]))}
                onClick={onClose}
              >
                <Glyph name="close" size={fontSize} color={tone.color} />
              </AlertClose>
            )}
          </AlertAction>
        )}
      </AlertRoot>
    </AlertToneContext.Provider>
  )
}
