'use client'

import {
  cloneElement,
  forwardRef,
  useCallback,
  useId,
  useRef,
  useState,
  type ForwardedRef,
  type ReactElement,
  type Ref,
  type SyntheticEvent,
} from 'react'
import { styled, type LiveValue } from '@gild-ui/react-core/style/styled'
import { keep } from '@umber-style/rtl'
import { mergeOverrides } from '@gild-ui/react-core/style/overrides'
import { useLiveValue } from '../style/hooks/useLiveValue'
import { type Theme } from '@gild-ui/shared/theme/themes'
import {
  TOOLTIP_GAP,
  TOOLTIP_MARGIN,
  getTooltipArrow,
  getTooltipChildName,
  getTooltipDescribedBy,
  getTooltipPlacementOrigins,
  hasTooltipTitle,
  isSameTooltipArrow,
  type TooltipArrowSide,
  type TooltipArrowState,
} from '@gild-ui/shared/dom/tooltip'
import {
  tooltipArrowShouldForwardProp,
  tooltipArrowStyles,
  tooltipDescriptionStyles,
  tooltipSurfaceShouldForwardProp,
  tooltipSurfaceStyles,
  tooltipTargetStyles,
} from '@gild-ui/shared/styles/Tooltip'
import { useDefaultProps } from '@gild-ui/react-core/theme/hooks/useDefaultProps'
import { Portal } from '../Portal'
import { useMergedRefs } from '@gild-ui/hooks/useMergedRefs'
import { getElementRef } from '../utils/getElementRef'
import {
  useAnchoredPlacement,
  type AnchoredPlacement,
  type PlacementContext,
} from '../utils/useAnchoredPlacement'
import { useTooltip } from './hooks/useTooltip'
import type { TooltipProps } from '@gild-ui/react-core/Tooltip/Tooltip.types'

export type {
  TooltipForwardedProps,
  TooltipPlacement,
  TooltipProps,
  TooltipSlots,
} from '@gild-ui/react-core/Tooltip/Tooltip.types'

const TooltipSurface = styled('div', {
  name: 'Tooltip',
  label: 'Tooltip',
  shouldForwardProp: tooltipSurfaceShouldForwardProp,
})<{
  layer: keyof Theme['zOrder']
  isInteractive: boolean
  borderRadius?: keyof Theme['radii']
  bg?: keyof Theme['background']
  textColor?: keyof Theme['text']
}>(tooltipSurfaceStyles(keep))

// The text a persistent description points at: there for assistive technology, not to be seen.
// audit-styled-ignore: hidden text, nothing of it to restyle
const TooltipDescription = styled('span', { label: 'TooltipDescription' })(tooltipDescriptionStyles)

// A disabled control sends no pointer events of its own, so the tooltip listens on this.
// audit-styled-ignore: a layout shim around the child, nothing of it to restyle
const TooltipTarget = styled('span', { label: 'TooltipTarget' })(tooltipTargetStyles)

// The arrow sticks out of the edge of the tooltip that faces the child, `offset` along it: a live
// value, so an arrow that moves with the tooltip is no new class. Its sides are the page's, measured
// from the tooltip's left edge, so the plugin leaves them (`keep`).
const TooltipArrow = styled('span', {
  name: 'Tooltip',
  slot: 'arrow',
  label: 'TooltipArrow',
  shouldForwardProp: tooltipArrowShouldForwardProp,
})<{ side: TooltipArrowSide; offset: LiveValue }>(tooltipArrowStyles(keep))

type ChildProps = Record<string, unknown> & { ref?: Ref<HTMLElement> }

// What the child already has with what it is handed: a handler of each runs, the child's first, a
// description is added to, anything else is replaced - as it would be had the parent cloned the
// child itself.
const mergeForwarded = (own: ChildProps, forwarded: Record<string, unknown>) =>
  Object.fromEntries(
    Object.entries(forwarded)
      .filter(([, value]) => value !== undefined)
      .map(([name, value]) => {
        const current = own[name]
        if (typeof value === 'function' && typeof current === 'function') {
          return [
            name,
            (...args: unknown[]) => {
              current(...args)
              value(...args)
            },
          ]
        }
        if (name === 'aria-describedby' && typeof current === 'string' && current)
          return [name, `${current} ${String(value)}`]
        return [name, value]
      })
  )

/**
 * @description A short description of one child, shown on hover, keyboard focus and a long touch -
 * a `role="tooltip"` in a `Portal`, placed beside its child and flipped for want of room. The
 * child is named by it (`aria-label`) or described by it (`aria-describedby`, with
 * `shouldDescribeChild`). It opens and closes after their delays, stays open while the pointer is
 * on the tooltip itself, closes on Escape, and never takes or traps the focus.
 */
export const Tooltip = forwardRef<HTMLElement, TooltipProps>(function Tooltip(
  {
    children,
    anchorPosition,
    title,
    placement: placementProp,
    hasArrow: hasArrowProp,
    enterDelay: enterDelayProp,
    leaveDelay: leaveDelayProp,
    enterTouchDelay: enterTouchDelayProp,
    leaveTouchDelay: leaveTouchDelayProp,
    shouldDescribeChild: shouldDescribeChildProp,
    isDescriptionPersistent: isDescriptionPersistentProp,
    isOpen: isOpenProp,
    defaultOpen = false,
    onOpen,
    onClose,
    isInteractive: isInteractiveProp,
    shouldWrapDisabledChild: shouldWrapDisabledChildProp,
    shouldOpenOnHover: shouldOpenOnHoverProp,
    shouldOpenOnFocus: shouldOpenOnFocusProp,
    shouldOpenOnTouch: shouldOpenOnTouchProp,
    slots,
    slotProps,
    layer: layerProp,
    borderRadius: borderRadiusProp,
    bg: bgProp,
    textColor: textColorProp,
    className,
    style,
    'data-testid': dataTestid,
    ...forwarded
  }: Readonly<TooltipProps>,
  forwardedRef: ForwardedRef<HTMLElement>
) {
  const dp = useDefaultProps('Tooltip')
  const placement = placementProp ?? dp.placement ?? 'top'
  const hasArrow = hasArrowProp ?? dp.hasArrow ?? false
  const shouldDescribeChild = shouldDescribeChildProp ?? dp.shouldDescribeChild ?? false
  const isDescriptionPersistent = isDescriptionPersistentProp ?? dp.isDescriptionPersistent ?? false
  const isInteractive = isInteractiveProp ?? dp.isInteractive ?? true
  const shouldWrapDisabledChild = shouldWrapDisabledChildProp ?? dp.shouldWrapDisabledChild ?? true
  const layer = layerProp ?? dp.layer ?? 'tooltip'
  const borderRadius = borderRadiusProp ?? dp.borderRadius
  const bg = bgProp ?? dp.bg
  const textColor = textColorProp ?? dp.textColor
  const id = useId()

  // At a point, nothing of the child or of the tooltip itself opens or closes it: `isOpen` does.
  const isAtPoint = anchorPosition !== undefined
  const { isOpen, childHandlers, surfaceHandlers } = useTooltip({
    isOpen: isOpenProp,
    defaultOpen,
    isAtPoint,
    onOpen,
    onClose,
    enterDelay: enterDelayProp ?? dp.enterDelay ?? 100,
    leaveDelay: leaveDelayProp ?? dp.leaveDelay ?? 0,
    enterTouchDelay: enterTouchDelayProp ?? dp.enterTouchDelay ?? 700,
    leaveTouchDelay: leaveTouchDelayProp ?? dp.leaveTouchDelay ?? 1500,
    shouldOpenOnHover: shouldOpenOnHoverProp ?? dp.shouldOpenOnHover ?? true,
    shouldOpenOnFocus: shouldOpenOnFocusProp ?? dp.shouldOpenOnFocus ?? true,
    shouldOpenOnTouch: shouldOpenOnTouchProp ?? dp.shouldOpenOnTouch ?? true,
    skipDelayDuration: dp.skipDelayDuration,
  })
  const hasTitle = hasTooltipTitle(title)
  const isShown = isOpen && hasTitle

  const anchorRef = useRef<HTMLElement | null>(null)
  // A tooltip at a point goes by the point alone, whatever child it has.
  const noAnchorRef = useRef<HTMLElement | null>(null)
  const surfaceRef = useRef<HTMLDivElement>(null)
  const childProps = (children?.props ?? {}) as ChildProps
  const forwardedProps = mergeForwarded(childProps, forwarded)
  const own = { ...childProps, ...forwardedProps } as ChildProps
  // A disabled control sends no pointer events, so the tooltip is placed against, and listens on,
  // a wrapper of its own; the control keeps its own ref.
  const isChildDisabled = shouldWrapDisabledChild && own.disabled === true
  const childRef = useMergedRefs(getElementRef<HTMLElement>(children), forwardedRef)
  const ref = useMergedRefs(isChildDisabled ? undefined : anchorRef, childRef)

  const [arrow, setArrow] = useState<TooltipArrowState | null>(null)
  const arrowOffset = useLiveValue(arrow?.offset ?? 0, 'px')
  const getOrigins = useCallback(
    (context: PlacementContext) => getTooltipPlacementOrigins(placement, context),
    [placement]
  )
  const onPlaced = useCallback(
    (placed: AnchoredPlacement) => {
      if (!hasArrow) return
      const next = getTooltipArrow(placed)
      setArrow((current) => (isSameTooltipArrow(current, next) ? current : next))
    },
    [hasArrow]
  )
  useAnchoredPlacement({
    isOpen: isShown,
    anchorRef: anchorPosition ? noAnchorRef : anchorRef,
    anchorPosition,
    surfaceRef,
    getOrigins,
    margin: TOOLTIP_MARGIN,
    gap: TOOLTIP_GAP,
    onPlaced,
  })

  // The handlers of the child itself come first, then the tooltip's.
  const handlers = Object.fromEntries(
    Object.entries(childHandlers).map(([name, handler]) => [
      name,
      (event: SyntheticEvent) => {
        ;(own[name] as ((event: SyntheticEvent) => void) | undefined)?.(event)
        handler(event)
      },
    ])
  )
  const ownDescription = own['aria-describedby'] as string | undefined
  const names = getTooltipChildName(title, own)
  // A persistent description points at a copy of the title that is always there, so the open
  // tooltip is not read as well.
  const descriptionId = `${id}-description`
  const hasPersistentDescription =
    children !== undefined && shouldDescribeChild && isDescriptionPersistent && hasTitle
  const describedBy = getTooltipDescribedBy({
    own: ownDescription,
    id,
    descriptionId,
    isShown,
    isPersistent: hasPersistentDescription,
  })
  const ariaProps = shouldDescribeChild ? { 'aria-describedby': describedBy } : names
  const child = children
    ? cloneElement(children as ReactElement<ChildProps>, {
        ...forwardedProps,
        ...(isChildDisabled || isAtPoint ? {} : handlers),
        ...ariaProps,
        ref,
      })
    : null

  return (
    <>
      {isChildDisabled && !isAtPoint ? (
        <TooltipTarget ref={anchorRef} {...handlers}>
          {child}
        </TooltipTarget>
      ) : (
        child
      )}
      {hasPersistentDescription && (
        <TooltipDescription id={descriptionId}>{title}</TooltipDescription>
      )}
      {isShown && (
        <Portal>
          <TooltipSurface
            {...mergeOverrides(slotProps?.root, { style, className })}
            as={slots?.root}
            ref={surfaceRef}
            id={id}
            role="tooltip"
            layer={layer}
            isInteractive={isInteractive}
            borderRadius={borderRadius}
            bg={bg}
            textColor={textColor}
            data-testid={dataTestid ?? slotProps?.root?.['data-testid']}
            {...(isAtPoint || !isInteractive ? {} : surfaceHandlers)}
          >
            {title}
            {hasArrow && arrow ? (
              <TooltipArrow
                {...slotProps?.arrow}
                as={slots?.arrow}
                side={arrow.side}
                offset={arrowOffset}
                aria-hidden="true"
              />
            ) : null}
          </TooltipSurface>
        </Portal>
      )}
    </>
  )
})
