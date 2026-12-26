'use client'

import { useCallback, useImperativeHandle } from 'react'
import { createShouldForwardProp } from '@gild-ui/shared/styles/shouldForwardProp'
import { computePopoverPosition } from '@gild-ui/shared/dom/popoverPosition'
import {
  popoverMargin,
  popoverOriginDefault,
  popoverPositionerShouldForwardProp,
} from '@gild-ui/shared/styles/Popover'
import { getSurfaceRadius } from '@gild-ui/core/utils'
import {
  AnchorLayer,
  BaseView,
  select,
  surfaceRadiusOf,
  useAnchoredLayout,
  type AnchoredLayoutContext,
} from '../base'
import { useTheme } from '../engine/styleEngine'
import { Modal } from '../Modal'
import { Paper } from '../Paper'
import { mergeOverrides } from '../style/overrides'
import { styled } from '../style/styled'
import { popoverClipStyles, popoverPositionerStyles, popoverSurfaceStyles } from './Popover.styles'
import type { PopoverProps } from '@gild-ui/react-core/Popover/Popover.types'

const Positioner = styled(BaseView, {
  name: 'Popover',
  slot: 'positioner',
  label: 'PopoverPositioner',
  shouldForwardProp: (prop, isAttribute) =>
    prop !== 'placement' && popoverPositionerShouldForwardProp(prop) && isAttribute(prop),
})(popoverPositionerStyles)

const Surface = styled(Paper, { name: 'Popover', label: 'Popover' })(popoverSurfaceStyles)

// A phone's view inside the surface, which cuts the content off (the surface draws the shadow).
const SurfaceClip = styled(BaseView, {
  label: 'PopoverClip',
  shouldForwardProp: createShouldForwardProp(['radius']),
})(popoverClipStyles)

/**
 * Floating content next to an anchor, over the page. It is built on `Modal`, so it has its layer, its
 * optional backdrop, its focus and its close on Escape (a phone's back button) and on a press outside;
 * it places the surface against `anchorEl` (or `anchorPosition`) by `anchorOrigin` and
 * `transformOrigin`, flipped and kept `marginThreshold` from the edges, mirrored right to left. Its
 * props are `@gild-ui/react`'s.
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
  // The spacing token in pixels (points on a phone), for the arithmetic of the placement.
  const margin = popoverMargin(theme, marginThreshold)
  const compute = useCallback(
    ({ anchorRect, point, surfaceSize, viewport, isRtl }: AnchoredLayoutContext) =>
      computePopoverPosition({
        anchorReference,
        anchorRect,
        anchorPosition: point ?? undefined,
        paperRect: surfaceSize,
        anchorOrigin,
        transformOrigin,
        viewport,
        marginThreshold: margin,
        isRtl,
      }),
    [anchorReference, anchorOrigin, transformOrigin, margin]
  )
  const { placement, surfaceRef, surfaceProps, layerProps, update } = useAnchoredLayout({
    isOpen: open,
    anchor: anchorReference === 'anchorEl' ? anchorEl : null,
    point: anchorReference === 'anchorPosition' ? anchorPosition : null,
    compute,
  })
  useImperativeHandle(action, () => ({ updatePosition: update }), [update])

  const ownSurfaceProps = mergeOverrides(slotProps?.root, { style, className })
  // A phone cuts the content off to the surface's corners: a style's, else a Paper's.
  const content = select({
    web: children,
    native: (
      <SurfaceClip radius={surfaceRadiusOf(ownSurfaceProps.style) ?? getSurfaceRadius(theme)}>
        {children}
      </SurfaceClip>
    ),
  })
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
      <AnchorLayer {...layerProps}>
        <Positioner
          {...slotProps?.positioner}
          ref={surfaceRef}
          placement={placement}
          {...surfaceProps}
        >
          {/* The surface is the popover: its own `data-*` and `aria-*` go there, as its `style` does. */}
          <Surface elevation={elevation} {...ownSurfaceProps} {...rest}>
            {content}
          </Surface>
        </Positioner>
      </AnchorLayer>
    </Modal>
  )
}
