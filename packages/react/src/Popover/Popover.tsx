'use client'

import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { styled } from '@gild-ui/react-core/style/styled'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import { Modal } from '../Modal'
import { Paper } from '../Paper'
import { mergeOverrides } from '@gild-ui/react-core/style/overrides'
import { computePopoverPosition, resolveAnchorEl } from '@gild-ui/shared/dom/popoverPosition'
import {
  popoverMargin,
  popoverOriginDefault,
  popoverPositionerShouldForwardProp,
  popoverPositionerStyles,
  popoverSurfaceStyles,
} from '@gild-ui/shared/styles/Popover'
import { isRtl } from '../utils/isRtl'
import type { PopoverProps } from '@gild-ui/react-core/Popover/Popover.types'

export type {
  PopoverActions,
  PopoverAnchorEl,
  PopoverOrigin,
  PopoverPosition,
  PopoverProps,
  PopoverReference,
} from '@gild-ui/react-core/Popover/Popover.types'

// The measured, positioned wrapper. Kept transparent so the inner Paper owns the
// visuals - its rounded corners are never clipped. Hidden until first positioned.
const Positioner = styled('div', {
  name: 'Popover',
  slot: 'positioner',
  label: 'PopoverPositioner',
  shouldForwardProp: popoverPositionerShouldForwardProp,
})<{ isPositioned: boolean }>(popoverPositionerStyles)

const Surface = styled(Paper, { name: 'Popover', label: 'Popover' })(popoverSurfaceStyles)

/**
 * @description Positions its content next to an anchor, portaled above the page.
 * Built on `Modal`, so it inherits the portal, optional backdrop, focus management,
 * scroll lock, and Escape/click-away close - then adds anchor positioning
 * (`anchorOrigin`/`transformOrigin`/`marginThreshold`).
 */
export function Popover({
  open,
  children,
  anchorEl = null,
  anchorReference = 'anchorEl',
  anchorPosition,
  anchorOrigin = popoverOriginDefault,
  transformOrigin = popoverOriginDefault,
  onClose,
  elevation = 8,
  marginThreshold = 2,
  container,
  action,
  slotProps,
  style,
  className,
  hasBackdrop = false,
  disableScrollLock = false,
  disableAriaHidden = false,
  shouldAutoFocus = true,
  shouldTrapFocus = true,
  shouldEnforceFocus = true,
  shouldRestoreFocus = true,
  shouldKeepMounted = false,
  layer = 'modal',
  ...rest
}: Readonly<PopoverProps>) {
  const theme = useTheme()
  const positionerRef = useRef<HTMLDivElement>(null)
  const [isPositioned, setIsPositioned] = useState(false)

  const anchorTop = anchorPosition?.top
  const anchorLeft = anchorPosition?.left
  // Resolve the spacing token to pixels for the (px-based) positioning math.
  const marginThresholdPx = popoverMargin(theme, marginThreshold)

  const setPositioningStyles = useCallback(() => {
    const element = positionerRef.current
    if (!element) {
      return
    }
    const resolved = resolveAnchorEl(anchorEl)
    const anchorRect =
      anchorReference === 'anchorEl' && resolved ? resolved.getBoundingClientRect() : null

    const positioning = computePopoverPosition({
      anchorReference,
      anchorRect,
      anchorPosition:
        anchorTop != null && anchorLeft != null ? { top: anchorTop, left: anchorLeft } : undefined,
      paperRect: { width: element.offsetWidth, height: element.offsetHeight },
      anchorOrigin,
      transformOrigin,
      viewport: { width: window.innerWidth, height: window.innerHeight },
      marginThreshold: marginThresholdPx,
      // `left` and `right` are the start and end sides: in a right-to-left page, the mirror.
      isRtl: isRtl(resolved ?? element),
    })

    if (positioning.top !== null) {
      element.style.top = `${positioning.top}px`
    }
    if (positioning.left !== null) {
      element.style.left = `${positioning.left}px`
    }
    element.style.transformOrigin = positioning.transformOrigin
    setIsPositioned(true)
  }, [
    anchorEl,
    anchorReference,
    anchorTop,
    anchorLeft,
    anchorOrigin,
    transformOrigin,
    marginThresholdPx,
  ])

  // Re-run on every render while open so the surface tracks late size changes
  // (e.g. an anchor-width style applied by the consumer after mount). Runs before
  // paint, so a reopen re-positions with no flash even though `isPositioned` stays set.
  useLayoutEffect(() => {
    if (open) {
      setPositioningStyles()
    }
  })

  useEffect(() => {
    if (!open) {
      return undefined
    }
    const handle = () => setPositioningStyles()
    window.addEventListener('resize', handle)
    if (disableScrollLock) {
      window.addEventListener('scroll', handle, true)
    }
    return () => {
      window.removeEventListener('resize', handle)
      window.removeEventListener('scroll', handle, true)
    }
  }, [open, disableScrollLock, setPositioningStyles])

  useImperativeHandle(action, () => ({ updatePosition: setPositioningStyles }), [
    setPositioningStyles,
  ])

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      hasBackdrop={hasBackdrop}
      shouldKeepMounted={shouldKeepMounted}
      shouldLockScroll={!disableScrollLock}
      disableAriaHidden={disableAriaHidden}
      shouldAutoFocus={shouldAutoFocus}
      shouldTrapFocus={shouldTrapFocus}
      shouldEnforceFocus={shouldEnforceFocus}
      shouldRestoreFocus={shouldRestoreFocus}
      portalContainer={container}
      layer={layer}
    >
      <Positioner ref={positionerRef} isPositioned={isPositioned} {...slotProps?.positioner}>
        {/* The surface is the popover: its own `data-*` and `aria-*` go there, as its `style` does. */}
        <Surface
          elevation={elevation}
          {...mergeOverrides(slotProps?.root, { style, className })}
          {...rest}
        >
          {children}
        </Surface>
      </Positioner>
    </Modal>
  )
}
