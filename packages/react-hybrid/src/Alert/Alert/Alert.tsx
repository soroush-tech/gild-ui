'use client'

import type { ComponentType } from 'react'
import { space } from '@soroush.tech/styled-system'
import {
  ALERT_SEVERITY_ICONS,
  alertIconShouldForwardProp,
  alertShouldForwardProp,
  resolveAlert,
} from '@gild-ui/shared/styles/Alert'
import { lengthInPoints } from '@gild-ui/shared/hybrid/theme'
import { BaseInline, BasePressable, BaseView, ColorScope, TextScope } from '../../base'
import { multiply, useTheme } from '../../engine/styleEngine'
import { useDefaultProps } from '../../hooks/useDefaultProps'
import { Icon } from '../../Icon'
import { mergeOverrides } from '../../style/overrides'
import { styled } from '../../style/styled'
import { systemParsers } from '../../style/systemProps'
import {
  alertActionStyles,
  alertCloseStyles,
  alertIconStyles,
  alertIconTone,
  alertMessageStyles,
  alertRootStyles,
  alertTone,
  type AlertStyleProps,
} from './Alert.styles'
import type { AlertProps } from '../../../../react/src/Alert/Alert/Alert.types'

type Props = Record<string, unknown>

const AlertRoot = styled(BaseView, {
  name: 'Alert',
  label: 'Alert',
  shouldForwardProp: alertShouldForwardProp,
  systemProps: systemParsers([space]),
})<AlertStyleProps>(alertRootStyles) as unknown as ComponentType<Props>

const AlertIcon = styled(BaseInline, {
  name: 'Alert',
  slot: 'icon',
  label: 'AlertIcon',
  shouldForwardProp: alertIconShouldForwardProp,
})<AlertStyleProps>(alertIconStyles) as unknown as ComponentType<Props>

const AlertMessage = styled(BaseView, { name: 'Alert', slot: 'message', label: 'AlertMessage' })(
  alertMessageStyles
) as unknown as ComponentType<Props>

const AlertAction = styled(BaseView, { name: 'Alert', slot: 'action', label: 'AlertAction' })(
  alertActionStyles
) as unknown as ComponentType<Props>

const AlertClose = styled(BasePressable, {
  name: 'Alert',
  slot: 'closeButton',
  label: 'AlertCloseButton',
})(...alertCloseStyles) as unknown as ComponentType<Props>

/**
 * An inline message with a severity: an icon, the message, an optional `AlertTitle`, an action and a
 * close control. `role="alert"` is announced at once, `"status"` politely. Tinted and outlined, its text
 * is the theme's text, so its contrast is the theme's; filled, it is the severity colour's
 * `contrastText`. Its props are `@gild-ui/react`'s.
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
  const hasAction = action !== undefined || onClose !== undefined
  const tone = alertTone(theme, severity, variant)
  const textSize = lengthInPoints(theme.fontSizes[1])

  return (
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
      <TextScope color={tone} fontSize={1} lineHeight="base" fontFamily="body">
        {icon !== false && (
          <AlertIcon
            {...mergeOverrides(slotProps?.icon)}
            severity={severity}
            variant={variant}
            aria-hidden
          >
            {/* The icon's colour, which a phone's drawing takes; the web's inherits the box's CSS. */}
            <ColorScope color={alertIconTone(theme, severity, variant)}>
              {icon ?? (
                <Icon
                  name={ALERT_SEVERITY_ICONS[severity]}
                  size={multiply(textSize, 1.25)}
                  color="inherit"
                />
              )}
            </ColorScope>
          </AlertIcon>
        )}
        <AlertMessage {...mergeOverrides(slotProps?.message)}>{children}</AlertMessage>
        {hasAction && (
          <AlertAction {...mergeOverrides(slotProps?.action)}>
            {action}
            {onClose && (
              <AlertClose
                {...mergeOverrides(slotProps?.closeButton)}
                aria-label={closeLabel}
                onClick={onClose}
              >
                <Icon name="close" size={textSize} color="inherit" />
              </AlertClose>
            )}
          </AlertAction>
        )}
      </TextScope>
    </AlertRoot>
  )
}
