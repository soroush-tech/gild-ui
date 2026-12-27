'use client'

import { useEffect, useRef, useState, type SyntheticEvent } from 'react'
import { styled } from '@gild-ui/react-core/style/styled'
import type { Theme } from '@gild-ui/shared/theme/themes'
import type { SnackbarAnchorOrigin, SnackbarCloseReason } from '@gild-ui/shared/props/Snackbar'
import {
  snackbarActionStyles,
  snackbarAnchorDefault,
  snackbarContentShouldForwardProp,
  snackbarContentStyles,
  snackbarMessageStyles,
  snackbarRootShouldForwardProp,
  snackbarRootStyles,
} from '@gild-ui/shared/styles/Snackbar'
import { useDefaultProps } from '@gild-ui/react-core/theme/hooks/useDefaultProps'
import { Grow } from '../Grow'
import { Portal } from '../Portal'
import { useControlled } from '@gild-ui/hooks/useControlled'
import { useAutoHide } from '@gild-ui/react-core/Snackbar/hooks/useAutoHide'
import { mergeOverrides } from '@gild-ui/react-core/style/overrides'
import type { SnackbarProps, SnackbarShape } from '@gild-ui/react-core/Snackbar/Snackbar.types'

export type {
  SnackbarAnchorOrigin,
  SnackbarCloseReason,
  SnackbarProps,
  SnackbarShape,
} from '@gild-ui/react-core/Snackbar/Snackbar.types'

const SnackbarRoot = styled('div', {
  name: 'Snackbar',
  label: 'Snackbar',
  shouldForwardProp: snackbarRootShouldForwardProp,
})<{ anchorOrigin: SnackbarAnchorOrigin; layer: keyof Theme['zOrder'] }>(snackbarRootStyles)

const SnackbarContent = styled('div', {
  name: 'Snackbar',
  slot: 'content',
  label: 'SnackbarContent',
  shouldForwardProp: snackbarContentShouldForwardProp,
})<{
  shape: SnackbarShape
  borderRadius?: keyof Theme['radii']
  bg?: keyof Theme['background']
  textColor?: keyof Theme['text']
}>(snackbarContentStyles)

const SnackbarMessage = styled('div', {
  name: 'Snackbar',
  slot: 'message',
  label: 'SnackbarMessage',
})(snackbarMessageStyles)

const SnackbarAction = styled('div', {
  name: 'Snackbar',
  slot: 'action',
  label: 'SnackbarAction',
})(snackbarActionStyles)

/**
 * @description A transient message in a corner of the window, through a `Portal`. It hides itself
 * after `autoHideDuration` - the clock stops while the pointer or the focus is on it - and asks to
 * close on Escape and on a click away, `onClose` told why. It is a `role="status"`, announced
 * politely, and never takes the focus. Several at once do not stack: the app queues them.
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
  const dp = useDefaultProps('Snackbar')
  const autoHideDuration = autoHideDurationProp ?? dp.autoHideDuration
  const resumeHideDuration = resumeHideDurationProp ?? dp.resumeHideDuration
  const anchorOrigin = anchorOriginProp ?? dp.anchorOrigin ?? snackbarAnchorDefault
  const layer = layerProp ?? dp.layer ?? 'snackbar'
  const shape = shapeProp ?? dp.shape ?? 'rounded'
  const borderRadius = borderRadiusProp ?? dp.borderRadius
  const bg = bgProp ?? dp.bg
  const textColor = textColorProp ?? dp.textColor
  const [isOpen, setIsOpen] = useControlled({ controlled: isOpenProp, default: defaultOpen })
  // In the tree from the moment it opens until its transition has taken it out.
  const [isMounted, setIsMounted] = useState(isOpen)
  if (isOpen && !isMounted) setIsMounted(true)

  const close = (event: Event | SyntheticEvent, reason: SnackbarCloseReason) => {
    onClose?.(event, reason)
    if (isOpenProp === undefined && reason !== 'clickaway') setIsOpen(false)
  }
  const latestClose = useRef(close)
  useEffect(() => {
    latestClose.current = close
  })

  const { pause, resume } = useAutoHide({
    isOpen,
    duration: autoHideDuration,
    resumeDuration: resumeHideDuration,
    onHide: () => latestClose.current(new Event('timeout'), 'timeout'),
  })

  const contentRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!isOpen) return undefined
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') latestClose.current(event, 'escapeKeyDown')
    }
    const handlePointerDown = (event: PointerEvent) => {
      if (!contentRef.current?.contains(event.target as Node))
        latestClose.current(event, 'clickaway')
    }
    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('pointerdown', handlePointerDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('pointerdown', handlePointerDown)
    }
  }, [isOpen])

  if (!isMounted) return null

  return (
    <Portal container={container}>
      <SnackbarRoot
        anchorOrigin={anchorOrigin}
        layer={layer}
        {...mergeOverrides(slotProps?.root, { style, className })}
      >
        <Transition isShown={isOpen} onExited={() => setIsMounted(false)}>
          <SnackbarContent
            {...slotProps?.content}
            {...attributes}
            ref={contentRef}
            role="status"
            shape={shape}
            borderRadius={borderRadius}
            bg={bg}
            textColor={textColor}
            onMouseEnter={pause}
            onMouseLeave={resume}
            onFocus={pause}
            onBlur={resume}
          >
            {children ?? (
              <>
                <SnackbarMessage {...slotProps?.message}>{message}</SnackbarMessage>
                {action ? <SnackbarAction {...slotProps?.action}>{action}</SnackbarAction> : null}
              </>
            )}
          </SnackbarContent>
        </Transition>
      </SnackbarRoot>
    </Portal>
  )
}
