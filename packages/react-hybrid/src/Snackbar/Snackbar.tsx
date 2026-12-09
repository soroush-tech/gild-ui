'use client'

import { useRef, useState, type ComponentType } from 'react'
import type { SnackbarCloseReason } from '@gild-ui/shared/props/Snackbar'
import { snackbarAnchorDefault } from '@gild-ui/shared/styles/Snackbar'
import { createShouldForwardProp } from '@gild-ui/shared/styles/shouldForwardProp'
import {
  BasePortal,
  BaseView,
  TextScope,
  useDismiss,
  useTriggerEvents,
  type DismissEvent,
} from '../base'
import { useTheme } from '../engine/styleEngine'
import { Grow } from '../Grow'
import { useDefaultProps } from '../hooks/useDefaultProps'
import { mergeOverrides } from '../style/overrides'
import { styled } from '../style/styled'
import { useAutoHide } from './hooks/useAutoHide'
import {
  snackbarActionStyles,
  snackbarContentStyles,
  snackbarMessageStyles,
  snackbarRootStyles,
  snackbarShadowStyles,
  snackbarTextColor,
} from './Snackbar.styles'
import type { SnackbarProps } from '../../../react/src/Snackbar/Snackbar.types'

type Loose = ComponentType<Record<string, unknown>>

const SnackbarRoot = styled(BaseView, {
  name: 'Snackbar',
  label: 'Snackbar',
  shouldForwardProp: createShouldForwardProp(['anchorOrigin', 'layer']),
})(snackbarRootStyles) as unknown as Loose

const SnackbarContent = styled(BaseView, {
  name: 'Snackbar',
  slot: 'content',
  label: 'SnackbarContent',
  shouldForwardProp: createShouldForwardProp(['shape', 'borderRadius', 'bg', 'textColor']),
})(snackbarContentStyles, snackbarShadowStyles) as unknown as Loose

const SnackbarMessage = styled(BaseView, {
  name: 'Snackbar',
  slot: 'message',
  label: 'SnackbarMessage',
})(snackbarMessageStyles) as unknown as Loose

const SnackbarAction = styled(BaseView, {
  name: 'Snackbar',
  slot: 'action',
  label: 'SnackbarAction',
})(snackbarActionStyles) as unknown as Loose

/**
 * A transient message along an edge of the window, over the page (a `Portal`). It hides itself after
 * `autoHideDuration`, the clock stopped while the user is at it (the pointer or the focus on the web, a
 * finger on a phone); on the web it asks to close on Escape and on a press away, `onClose` told why. It
 * is a `role="status"`, announced politely, and never takes the focus. Its props are `@gild-ui/react`'s.
 */
export function Snackbar({
  isOpen: isOpenProp,
  defaultOpen = false,
  onClose,
  autoHideDuration: autoHideDurationProp,
  resumeHideDuration: resumeHideDurationProp,
  message,
  action,
  children,
  anchorOrigin: anchorOriginProp,
  transition: Transition = Grow,
  layer: layerProp,
  shape: shapeProp,
  borderRadius: borderRadiusProp,
  bg: bgProp,
  textColor: textColorProp,
  container,
  className,
  style,
  slotProps,
  // Only `data-*` and `aria-*` are left: they go to the `status`, the element that is announced.
  ...attributes
}: Readonly<SnackbarProps>) {
  const theme = useTheme()
  const dp = useDefaultProps('Snackbar')
  const textColor = textColorProp ?? dp.textColor
  const [ownOpen, setOwnOpen] = useState(defaultOpen)
  const isOpen = isOpenProp ?? ownOpen
  // In the tree from the moment it opens until its transition has taken it out.
  const [isMounted, setIsMounted] = useState(isOpen)
  if (isOpen && !isMounted) setIsMounted(true)

  const close = (event: DismissEvent, reason: SnackbarCloseReason) => {
    onClose?.(event, reason)
    // Uncontrolled, it closes itself, but not on a press away.
    if (isOpenProp === undefined && reason !== 'clickaway') setOwnOpen(false)
  }
  // One handler for every reason, so each platform runs it, whichever reasons it has.
  const closeFor = (reason: SnackbarCloseReason) => (event: DismissEvent) => close(event, reason)

  const { pause, resume } = useAutoHide({
    isOpen,
    duration: autoHideDurationProp ?? dp.autoHideDuration,
    resumeDuration: resumeHideDurationProp ?? dp.resumeHideDuration,
    onHide: () => closeFor('timeout')(new Event('timeout')),
  })

  const contentRef = useRef(null)
  useDismiss({
    isOpen,
    onEscape: closeFor('escapeKeyDown'),
    onOutsidePress: closeFor('clickaway'),
    insideRef: contentRef,
    // A snackbar is not what the back button closes: the screen is.
    back: false,
  })

  // The clock stops while the user is at it.
  const engaging = useTriggerEvents({ onEngage: pause, onRelease: resume })

  if (!isMounted) return null

  return (
    <BasePortal container={container}>
      <SnackbarRoot
        anchorOrigin={anchorOriginProp ?? dp.anchorOrigin ?? snackbarAnchorDefault}
        layer={layerProp ?? dp.layer ?? 'snackbar'}
        {...mergeOverrides(slotProps?.root, { style, className })}
      >
        <Transition isShown={isOpen} onExited={() => setIsMounted(false)}>
          <SnackbarContent
            {...mergeOverrides(slotProps?.content)}
            {...attributes}
            ref={contentRef}
            role="status"
            aria-live="polite"
            shape={shapeProp ?? dp.shape ?? 'rounded'}
            borderRadius={borderRadiusProp ?? dp.borderRadius}
            bg={bgProp ?? dp.bg}
            textColor={textColor}
            {...engaging}
          >
            <TextScope
              color={snackbarTextColor(theme, textColor)}
              fontSize={1}
              lineHeight="base"
              fontFamily="body"
            >
              {children ?? (
                <>
                  <SnackbarMessage {...mergeOverrides(slotProps?.message)}>
                    {message}
                  </SnackbarMessage>
                  {action ? (
                    <SnackbarAction {...mergeOverrides(slotProps?.action)}>{action}</SnackbarAction>
                  ) : null}
                </>
              )}
            </TextScope>
          </SnackbarContent>
        </Transition>
      </SnackbarRoot>
    </BasePortal>
  )
}
