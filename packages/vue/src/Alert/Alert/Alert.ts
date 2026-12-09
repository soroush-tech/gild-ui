import { defineComponent, h, type SlotsType } from 'vue'
import { space } from '@soroush.tech/styled-system'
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
import { styled } from '../../styled'
import { declare } from '../../props'
import { mergeOverrides } from '../../overrides'
import { useDefaultProps } from '../../useDefaultProps'
import { Icon } from '../../Icon'
import type { AlertProps, AlertSlots } from './Alert.types'

const AlertRoot = styled('div', {
  name: 'Alert',
  label: 'Alert',
  shouldForwardProp: alertShouldForwardProp,
  systemProps: [space],
})(alertRootStyles)

const AlertIcon = styled('span', {
  name: 'Alert',
  slot: 'icon',
  label: 'AlertIcon',
  shouldForwardProp: alertIconShouldForwardProp,
})(alertIconStyles)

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
 * it is the severity color's `contrastText`. The message is the default slot; `icon` and `action`
 * are slots, and `@close` shows the close control.
 */
export const Alert = defineComponent<
  AlertProps,
  Record<never, never>,
  string,
  SlotsType<AlertSlots>
>(
  (props, { attrs, slots }) => {
    const defaults = useDefaultProps('Alert')
    // The attributes of the root, read as values: the engine takes `style` as a sheet entry.
    const attributes: Readonly<Record<string, unknown>> = attrs
    return () => {
      const { icon, onClose, slotProps, style } = props
      const { severity, variant, closeLabel, role, borderRadius } = resolveAlert(
        props,
        defaults.value
      )
      const hasAction = slots.action !== undefined || onClose !== undefined
      return h(
        AlertRoot,
        {
          // Its `data-*`, `aria-*`, listeners and space props, in the order they were given.
          ...attributes,
          role,
          severity,
          variant,
          borderRadius,
          ...mergeOverrides(slotProps?.root, { style, class: attributes.class }),
        },
        () =>
          [
            icon !== false &&
              h(AlertIcon, { ...mergeOverrides(slotProps?.icon), severity, variant }, () =>
                slots.icon
                  ? slots.icon()
                  : h(Icon, { name: ALERT_SEVERITY_ICONS[severity], size: '1em', color: 'inherit' })
              ),
            h(AlertMessage, mergeOverrides(slotProps?.message), () => slots.default?.()),
            hasAction &&
              h(AlertAction, mergeOverrides(slotProps?.action), () =>
                [
                  slots.action?.(),
                  onClose &&
                    h(
                      AlertClose,
                      {
                        ...mergeOverrides(slotProps?.closeButton),
                        type: 'button',
                        'aria-label': closeLabel,
                        onClick: onClose,
                      },
                      () => h(Icon, { name: 'close', size: '1em', color: 'inherit' })
                    ),
                ].filter(Boolean)
              ),
          ].filter(Boolean)
      )
    }
  },
  {
    name: 'Alert',
    inheritAttrs: false,
    props: declare(
      'severity',
      'variant',
      'icon',
      'onClose',
      'closeLabel',
      'role',
      'borderRadius',
      'slotProps',
      'style'
    ),
    slots: {},
  }
)
