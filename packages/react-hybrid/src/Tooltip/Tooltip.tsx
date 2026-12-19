'use client'

import {
  cloneElement,
  useCallback,
  useId,
  useRef,
  type ComponentType,
  type ReactElement,
  type Ref,
} from 'react'
import {
  computeAnchoredPosition,
  placementRect,
  type PlacementContext,
} from '@gild-ui/shared/dom/anchoredPlacement'
import {
  TOOLTIP_GAP,
  TOOLTIP_MARGIN,
  getTooltipArrow,
  getTooltipChildName,
  getTooltipPlacementOrigins,
  hasTooltipTitle,
} from '@gild-ui/shared/dom/tooltip'
import { createShouldForwardProp } from '@gild-ui/shared/styles/shouldForwardProp'
import {
  AnchorLayer,
  BaseInline,
  BasePortal,
  BaseView,
  TextScope,
  describeChild,
  isTriggerTarget,
  useAnchoredLayout,
  useLiveNumber,
  type AnchoredLayoutContext,
} from '../base'
import { useTheme } from '../engine/styleEngine'
import { useDefaultProps } from '../hooks/useDefaultProps'
import { mergeOverrides } from '../style/overrides'
import { styled } from '../style/styled'
import { useMergedRef } from './hooks/useMergedRef'
import { useTooltip } from './hooks/useTooltip'
import {
  tooltipArrowStyles,
  tooltipShadowStyles,
  tooltipSurfaceStyles,
  tooltipTargetStyles,
  tooltipTextColor,
} from './Tooltip.styles'
import type { TooltipProps } from '../../../react/src/Tooltip/Tooltip.types'

type Loose = ComponentType<Record<string, unknown>>

const TooltipSurface = styled(BaseView, {
  name: 'Tooltip',
  label: 'Tooltip',
  shouldForwardProp: createShouldForwardProp([
    'layer',
    'isInteractive',
    'borderRadius',
    'bg',
    'textColor',
    'placed',
  ]),
})(tooltipSurfaceStyles, tooltipShadowStyles) as unknown as Loose

// A disabled control sends no pointer events of its own, and a phone's plain view takes no press: the
// tooltip listens on this, and the screen reader goes on to the child.
const TooltipTarget = styled(BaseInline, { label: 'TooltipTarget' })(
  tooltipTargetStyles
) as unknown as Loose

const TooltipArrow = styled(BaseView, {
  name: 'Tooltip',
  slot: 'arrow',
  label: 'TooltipArrow',
  shouldForwardProp: createShouldForwardProp(['side', 'offset', 'bg']),
})(tooltipArrowStyles) as unknown as Loose

type ChildProps = Record<string, unknown> & { ref?: Ref<unknown> }

// What the child already has with what it is handed: a handler of each runs, the child's first, a
// description is added to, anything else is replaced, as had the parent cloned the child itself.
const mergeForwarded = (own: ChildProps, forwarded: Record<string, unknown>) =>
  Object.fromEntries(
    Object.entries(forwarded)
      .filter(([, value]) => value !== undefined)
      .map(([name, value]) => {
        const current = own[name]
        if (typeof value === 'function' && typeof current === 'function')
          return [
            name,
            (...args: unknown[]) => {
              current(...args)
              value(...args)
            },
          ]
        if (name === 'aria-describedby' && typeof current === 'string' && current)
          return [name, `${current} ${String(value)}`]
        return [name, value]
      })
  )

/**
 * A short description of one child, in a `role="tooltip"` over the page (a `Portal`), placed beside it
 * and flipped for want of room. It opens on hover and keyboard focus on the web, on a long press (and a
 * press of a child that takes none) on a phone; after its delays; it stays open while the pointer is on
 * it, and closes on Escape. The child is named by it (`aria-label`) or described by it
 * (`shouldDescribeChild`). It never takes or traps the focus. Its props are `@gild-ui/react`'s.
 */
export function Tooltip({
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
  ref: forwardedRef,
  ...forwarded
}: Readonly<TooltipProps>) {
  const theme = useTheme()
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
  const hasTitle = hasTooltipTitle(title)
  const { isOpen, childHandlers, wrapperHandlers, surfaceHandlers } = useTooltip({
    isOpen: isOpenProp,
    defaultOpen,
    isAtPoint,
    hasTitle,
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
  const isShown = isOpen && hasTitle

  const anchorRef = useRef<unknown>(null)
  const childProps = (children?.props ?? {}) as ChildProps
  const forwardedProps = mergeForwarded(childProps, forwarded)
  const own = { ...childProps, ...forwardedProps } as ChildProps
  // A child that takes no press (a disabled control; on a phone, one that is not pressable) is wrapped,
  // and the tooltip is placed against, and listens on, the wrapper; the child keeps its own ref.
  const isWrapped = (shouldWrapDisabledChild && own.disabled === true) || !isTriggerTarget(own)
  const ref = useMergedRef(isWrapped ? undefined : anchorRef, childProps.ref, forwardedRef)

  const compute = useCallback(
    ({ anchorRect, point, surfaceSize, viewport, isRtl }: AnchoredLayoutContext) => {
      // A point with no element to go by is an anchor of no size, where the point is.
      const rect = anchorRect ?? (point && placementRect(point.top, point.left, 0, 0))
      if (!rect) return null
      const context: PlacementContext = { anchorRect: rect, surfaceSize, viewport, isRtl }
      const at = computeAnchoredPosition({
        context,
        origins: getTooltipPlacementOrigins(placement, context),
        margin: TOOLTIP_MARGIN,
        gap: TOOLTIP_GAP,
      })
      return { ...at, arrow: getTooltipArrow({ ...context, ...at }) }
    },
    [placement]
  )
  const {
    placement: where,
    surfaceRef,
    surfaceProps,
    layerProps,
  } = useAnchoredLayout({
    isOpen: isShown,
    // A tooltip at a point goes by the point alone, whatever child it has.
    anchor: isAtPoint ? null : () => anchorRef.current,
    point: anchorPosition,
    compute,
  })
  // The arrow's offset is a CSS variable on the web: its class stays the same wherever it points.
  const arrowOffset = useLiveNumber(where?.arrow.offset ?? 0)

  const names = getTooltipChildName(title, own)
  const description = describeChild({
    id,
    descriptionId: `${id}-description`,
    own: own['aria-describedby'] as string | undefined,
    text: title,
    isShown,
    isPersistent:
      children !== undefined && shouldDescribeChild && isDescriptionPersistent && hasTitle,
  })
  const ariaProps = shouldDescribeChild ? description.childProps : names
  // The child's own handlers run first, then the tooltip's.
  const handlers = mergeForwarded(own, isWrapped ? {} : childHandlers)
  const child = children
    ? cloneElement(children as ReactElement<ChildProps>, {
        ...forwardedProps,
        ...(isAtPoint ? {} : handlers),
        ...ariaProps,
        ref,
      })
    : null

  return (
    <>
      {isWrapped && !isAtPoint ? (
        <TooltipTarget
          ref={anchorRef}
          accessible={false}
          data-testid={dataTestid && `${dataTestid}-target`}
          {...wrapperHandlers}
        >
          {child}
        </TooltipTarget>
      ) : (
        child
      )}
      {shouldDescribeChild && description.element}
      {isShown && (
        <BasePortal>
          <AnchorLayer {...layerProps}>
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
              placed={where && { top: where.top, left: where.left }}
              data-testid={dataTestid ?? slotProps?.root?.['data-testid']}
              {...surfaceProps}
              {...(isAtPoint || !isInteractive ? {} : surfaceHandlers)}
            >
              <TextScope
                color={tooltipTextColor(theme, textColor)}
                fontSize={0}
                lineHeight="base"
                fontFamily="body"
              >
                {title}
              </TextScope>
              {hasArrow && where ? (
                <TooltipArrow
                  {...mergeOverrides(slotProps?.arrow)}
                  as={slots?.arrow}
                  side={where.arrow.side}
                  offset={arrowOffset}
                  bg={bg}
                  aria-hidden
                />
              ) : null}
            </TooltipSurface>
          </AnchorLayer>
        </BasePortal>
      )}
    </>
  )
}
