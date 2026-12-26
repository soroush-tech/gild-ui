'use client'

import { space } from '@soroush.tech/styled-system'
import { styled } from '@gild-ui/react-core/style/styled'
import { mergeOverrides } from '@gild-ui/react-core/style/overrides'
import {
  ALERT_SEVERITY_ICONS,
  alertActionStyles,
  alertCloseStyles,
  alertIconShouldForwardProp,
  alertIconStyles,
  alertMessageStyles,
  alertRootStyles,
  alertShouldForwardProp,
  resolveAlert,
} from '@gild-ui/shared/styles/Alert'
import { useDefaultProps } from '@gild-ui/react-core/theme/hooks/useDefaultProps'
import { Icon } from '#src/Icon'
import type {
  AlertProps,
  AlertSeverity,
  AlertVariant,
} from '@gild-ui/react-core/Alert/Alert/Alert.types'

interface RootStyle {
  severity: AlertSeverity
  variant: AlertVariant
  borderRadius?: NonNullable<AlertProps['borderRadius']>
}

const AlertRoot = styled('div', {
  name: 'Alert',
  label: 'Alert',
  shouldForwardProp: alertShouldForwardProp,
  systemProps: [space],
})<RootStyle>(alertRootStyles)

const AlertIcon = styled('span', {
  name: 'Alert',
  slot: 'icon',
  label: 'AlertIcon',
  shouldForwardProp: alertIconShouldForwardProp,
})<RootStyle>(alertIconStyles)

const AlertMessage = styled('div', {
  name: 'Alert',
  slot: 'message',
  label: 'AlertMessage',
})(alertMessageStyles)

const AlertAction = styled('div', {
  name: 'Alert',
  slot: 'action',
  label: 'AlertAction',
})(alertActionStyles)

const AlertClose = styled('button', {
  name: 'Alert',
  slot: 'closeButton',
  label: 'AlertCloseButton',
})(alertCloseStyles)

/**
 * @description An inline message with a severity: an icon, the message, an optional `AlertTitle`,
 * an action and a close control. `role="alert"` is announced at once, `"status"` politely. Tinted
 * and outlined, its text is the theme's text on a surface, so its contrast is the theme's; filled,
 * it is the severity color's `contrastText`.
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

  return (
    <AlertRoot
      {...mergeOverrides(slotProps?.root, { style, className })}
      role={role}
      severity={severity}
      variant={variant}
      borderRadius={borderRadius}
      data-testid={dataTestid}
      {...spaceProps}
    >
      {icon !== false && (
        <AlertIcon {...slotProps?.icon} severity={severity} variant={variant}>
          {icon ?? <Icon name={ALERT_SEVERITY_ICONS[severity]} size="1em" color="inherit" />}
        </AlertIcon>
      )}
      <AlertMessage {...slotProps?.message}>{children}</AlertMessage>
      {hasAction && (
        <AlertAction {...slotProps?.action}>
          {action}
          {onClose && (
            <AlertClose
              {...slotProps?.closeButton}
              type="button"
              aria-label={closeLabel}
              onClick={onClose}
            >
              <Icon name="close" size="1em" color="inherit" />
            </AlertClose>
          )}
        </AlertAction>
      )}
    </AlertRoot>
  )
}
