import {
  cloneElement,
  forwardRef,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ForwardedRef,
  type ReactElement,
  type SyntheticEvent,
} from 'react'
import type { LayoutChangeEvent } from 'react-native'
import { createShouldForwardProp } from '@soroush.tech/styled-system/should-forward-prop'
import { get } from '@soroush.tech/styled-system'
import { themeDefault } from '@gild-ui/core/theme'
import { getSurfaceRadius } from '@gild-ui/core/utils'
import {
  computeAnchoredPosition,
  placementRect,
  type AnchoredPlacement,
} from '@gild-ui/shared/dom/anchoredPlacement'
import {
  TOOLTIP_GAP,
  TOOLTIP_MARGIN,
  createTooltipDelays,
  getThemeTooltipGroup,
  getTooltipArrow,
  getTooltipPlacementOrigins,
  hasTooltipTitle,
  type TooltipArrowState,
  type TooltipDelayState,
} from '@gild-ui/shared/dom/tooltip'
import { tooltipArrowShouldForwardProp, tooltipArrowStyles } from '@gild-ui/shared/styles/Tooltip'
import type { TooltipOwnerState } from '@gild-ui/shared/props/Tooltip'
import type { StyleTheme, Theme } from '@gild-ui/shared/theme/themes'
import { mergeOverrides } from '../platform/overrides'
import { styled } from '@gild-ui/react-core/style/styled'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import { useDefaultProps } from '@gild-ui/react-core/theme/hooks/useDefaultProps'
import {
  TooltipGroupContext,
  type TooltipGroupState,
} from '@gild-ui/react-core/Tooltip/TooltipGroupContext'
import type { TooltipProps } from '@gild-ui/react-core/Tooltip/Tooltip.types'
import { nativeShadow } from '../Paper/elevation'
import { Portal } from '../Portal'

// The phone's Tooltip, over the same props as the web's. A phone has no hover, no keyboard focus to
// answer and no Escape key: a tooltip opens on a long press of its child (held `enterTouchDelay`), or on
// a press of a child that does nothing of its own (an icon, a label), and closes `leaveTouchDelay` after
// the finger lifts, or on a press of the tooltip itself. It is drawn into the app's `PortalHost`, over
// the screens, on a layer that lets every touch through but the surface's; the child and the layer are
// measured where they sit in the window (`measureInWindow`), and the surface is placed beside the child
// by the web's own arithmetic: the side, the flip for want of room, the gap and the margin. The child is
// named by a title that is text (`aria-label`), or, with `shouldDescribeChild`, given it as its
// `accessibilityHint`, the phone's description.

/** A native view, measured where it sits in the window. */
interface Measurable {
  measureInWindow: (callback: (x: number, y: number, width: number, height: number) => void) => void
}

type ChildProps = Record<string, unknown>
type Press = (event: SyntheticEvent) => void

// Over the whole host, taking no touch of its own: the surface does.
const TooltipLayer = styled('div', {
  label: 'TooltipLayer',
  shouldForwardProp: createShouldForwardProp(['layer']),
})<{ layer: keyof Theme['zOrder']; onLayout: () => void }>(
  // The touch rule in the object style: react-native-web draws `box-none` from a style it compiles,
  // and drops it from one a function gives.
  { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, pointerEvents: 'box-none' },
  ({ theme, layer }) => ({ zIndex: theme.zOrder[layer] })
)

interface SurfaceProps {
  theme: StyleTheme
  placement: { top: number; left: number } | null
  bg?: keyof Theme['background']
  borderRadius?: keyof Theme['radii']
}

const surfaceColor = (theme: StyleTheme, bg: SurfaceProps['bg']) =>
  get(theme, `background.${bg ?? 'modal'}`) as string

// The surface, a press of which closes it: hidden until it is laid out and placed.
const TooltipSurface = styled('button', {
  name: 'Tooltip',
  label: 'Tooltip',
  shouldForwardProp: createShouldForwardProp(['placement', 'bg', 'borderRadius']),
})<Omit<SurfaceProps, 'theme'> & { onLayout: (event: LayoutChangeEvent) => void }>(
  ({ theme, placement, bg, borderRadius }: SurfaceProps) => ({
    position: 'absolute' as const,
    ...(placement === null ? { opacity: 0 } : { top: placement.top, left: placement.left }),
    maxWidth: 320,
    paddingVertical: theme.space[0.5],
    paddingHorizontal: theme.space[1],
    borderRadius: getSurfaceRadius(theme, borderRadius),
    backgroundColor: surfaceColor(theme, bg),
    ...nativeShadow(theme, 4),
  })
)

// A title that is text, in the tooltip's color and size.
const TooltipText = styled('span', {
  label: 'TooltipText',
  shouldForwardProp: createShouldForwardProp(['textColor']),
})(({ theme, textColor }: { theme: StyleTheme; textColor?: keyof Theme['text'] }) => ({
  color: get(theme, `text.${textColor ?? themeDefault(theme, 'textColor', 'initial')}`),
  fontSize: theme.fontSizes[0],
}))

// The arrow: the web's, in the surface's own color - a phone has no `inherit`.
const TooltipArrow = styled('div', {
  name: 'Tooltip',
  slot: 'arrow',
  label: 'TooltipArrow',
  shouldForwardProp: (prop: string) => tooltipArrowShouldForwardProp(prop) && prop !== 'bg',
})((props: TooltipArrowState & { theme: StyleTheme; bg?: NonNullable<SurfaceProps['bg']> }) => ({
  ...tooltipArrowStyles()(props),
  backgroundColor: surfaceColor(props.theme, props.bg),
}))

// The child, as the measured view the tooltip is placed against; a press of it opens the tooltip when
// the child takes none of its own.
const TooltipTarget = styled('button', { label: 'TooltipTarget' })<{
  onLongPress?: Press
  onPressIn?: () => void
  onPressOut?: Press
  delayLongPress?: number
  accessible?: boolean
  accessibilityHint?: string
  collapsable?: boolean
}>({ alignSelf: 'flex-start' })

const isInteractiveChild = (own: ChildProps) =>
  typeof own.onClick === 'function' || typeof own.onPress === 'function'

/**
 * Whether the tooltip's target takes the presses for the child: a child that does nothing of its own,
 * or a disabled one when `shouldWrapDisabledChild`.
 */
const isPressTarget = (own: ChildProps, shouldWrapDisabledChild: boolean) =>
  !isInteractiveChild(own) || (shouldWrapDisabledChild && own.disabled === true)

type TooltipDefaulted = Pick<
  TooltipOwnerState,
  | 'placement'
  | 'hasArrow'
  | 'shouldDescribeChild'
  | 'shouldWrapDisabledChild'
  | 'shouldOpenOnTouch'
  | 'enterTouchDelay'
  | 'leaveTouchDelay'
  | 'layer'
  | 'bg'
>

/** What a tooltip reads: its own prop, else the theme's default prop, else the default. */
const resolveTooltip = (own: TooltipDefaulted, dp: Partial<TooltipOwnerState>) => ({
  placement: own.placement ?? dp.placement ?? 'top',
  hasArrow: own.hasArrow ?? dp.hasArrow ?? false,
  shouldDescribeChild: own.shouldDescribeChild ?? dp.shouldDescribeChild ?? false,
  shouldWrapDisabledChild: own.shouldWrapDisabledChild ?? dp.shouldWrapDisabledChild ?? true,
  shouldOpenOnTouch: own.shouldOpenOnTouch ?? dp.shouldOpenOnTouch ?? true,
  enterTouchDelay: own.enterTouchDelay ?? dp.enterTouchDelay ?? 700,
  leaveTouchDelay: own.leaveTouchDelay ?? dp.leaveTouchDelay ?? 1500,
  layer: own.layer ?? dp.layer ?? 'tooltip',
  bg: own.bg ?? dp.bg,
  skipDelayDuration: dp.skipDelayDuration ?? 0,
})

/**
 * How a title that is text names the child to a screen reader: as its hint when it describes it, else
 * as its label - and not at all over a child named or hidden already.
 */
const titleAccessibility = (title: unknown, own: ChildProps, shouldDescribeChild: boolean) => {
  if (typeof title !== 'string' || own['aria-label'] || own['aria-hidden'] === true) return {}
  return shouldDescribeChild ? { accessibilityHint: title } : { 'aria-label': title }
}

/**
 * The group a tooltip is in: the nearest `TooltipGroup`, else the theme's for every tooltip when its
 * `skipDelayDuration` is above nothing, else none.
 */
const tooltipGroupOf = (
  nearest: TooltipGroupState | null,
  theme: object,
  skipDelayDuration: number
): TooltipGroupState | null => {
  if (nearest) return nearest
  return skipDelayDuration > 0
    ? getThemeTooltipGroup<Event | SyntheticEvent>(theme, skipDelayDuration)
    : null
}

/** The arrow of a placed tooltip that `hasArrow`: its side and its offset along it. */
const arrowOf = (hasArrow: boolean, placed: AnchoredPlacement | null) =>
  hasArrow && placed ? getTooltipArrow(placed) : null

/** Gives `node` to `ref`, a function or an object. */
const assignRef = (ref: ForwardedRef<HTMLElement>, node: HTMLElement | null) => {
  if (typeof ref === 'function') ref(node)
  else if (ref) ref.current = node
}

/**
 * @description A short description of one child, shown on a long press of it - or a press of a child
 * that does nothing of its own - over the screens, through the app's `PortalHost`, placed beside the
 * child and flipped for want of room. It closes a while after the finger lifts, or on a press of it.
 */
export const Tooltip = forwardRef<HTMLElement, TooltipProps>(function Tooltip(
  {
    children,
    anchorPosition,
    title,
    placement: placementProp,
    hasArrow: hasArrowProp,
    enterTouchDelay: enterTouchDelayProp,
    leaveTouchDelay: leaveTouchDelayProp,
    shouldDescribeChild: shouldDescribeChildProp,
    isOpen: isOpenProp,
    defaultOpen = false,
    onOpen,
    onClose,
    shouldWrapDisabledChild: shouldWrapDisabledChildProp,
    shouldOpenOnTouch: shouldOpenOnTouchProp,
    slotProps,
    layer: layerProp,
    borderRadius: borderRadiusProp,
    bg: bgProp,
    textColor: textColorProp,
    className,
    style,
    'data-testid': dataTestid,
    // What a pointer, a keyboard or a document does: accepted and not used on a phone.
    enterDelay: _enterDelay,
    leaveDelay: _leaveDelay,
    isDescriptionPersistent: _isDescriptionPersistent,
    isInteractive: _isInteractive,
    shouldOpenOnHover: _shouldOpenOnHover,
    shouldOpenOnFocus: _shouldOpenOnFocus,
    slots: _slots,
    ...forwarded
  }: Readonly<TooltipProps>,
  ref: ForwardedRef<HTMLElement>
) {
  const theme = useTheme()
  const dp = useDefaultProps('Tooltip')
  const {
    placement,
    hasArrow,
    shouldDescribeChild,
    shouldWrapDisabledChild,
    shouldOpenOnTouch,
    enterTouchDelay,
    leaveTouchDelay,
    layer,
    bg,
    skipDelayDuration,
  } = resolveTooltip(
    {
      placement: placementProp,
      hasArrow: hasArrowProp,
      shouldDescribeChild: shouldDescribeChildProp,
      shouldWrapDisabledChild: shouldWrapDisabledChildProp,
      shouldOpenOnTouch: shouldOpenOnTouchProp,
      enterTouchDelay: enterTouchDelayProp,
      leaveTouchDelay: leaveTouchDelayProp,
      layer: layerProp,
      bg: bgProp,
    },
    dp
  )

  const [ownOpen, setOwnOpen] = useState(defaultOpen)
  const isOpen = isOpenProp ?? ownOpen
  const isAtPoint = anchorPosition !== undefined
  const isShown = isOpen && hasTooltipTitle(title)

  // A group opens the next tooltip at once and closes the one before; one the app controls is left out.
  const nearestGroup = useContext(TooltipGroupContext)
  const group = tooltipGroupOf(nearestGroup, theme, skipDelayDuration)
  const latest = useRef<TooltipDelayState<Event | SyntheticEvent>>({
    isOpen,
    isOpenProp,
    isAtPoint,
    onOpen,
    onClose,
    group,
  })
  useEffect(() => {
    latest.current = { isOpen, isOpenProp, isAtPoint, onOpen, onClose, group }
  })
  const read = useCallback(() => latest.current, [])
  const [delays] = useState(() => createTooltipDelays<Event | SyntheticEvent>(read, setOwnOpen))
  const { ask, closeNow } = delays
  useEffect(() => delays.clear, [delays])
  const isInGroup = group !== null && isOpenProp === undefined
  useEffect(() => {
    if (!isInGroup || !isOpen) return undefined
    group.open(closeNow)
    return () => group.release(closeNow)
  }, [group, isInGroup, isOpen, closeNow])

  // Opened by a finger: it closes `leaveTouchDelay` after the finger lifts.
  const isFingerDown = useRef(false)
  const touchEvent = useRef<SyntheticEvent | null>(null)
  useEffect(() => {
    if (isOpen && touchEvent.current && !isFingerDown.current)
      ask(false, touchEvent.current, leaveTouchDelay)
  }, [isOpen, ask, leaveTouchDelay])
  const touchHandlers = {
    onLongPress: (event: SyntheticEvent) => {
      touchEvent.current = event
      ask(true, event, 0)
    },
    onPressIn: () => {
      isFingerDown.current = true
    },
    onPressOut: (event: SyntheticEvent) => {
      isFingerDown.current = false
      if (latest.current.isOpen && touchEvent.current) ask(false, event, leaveTouchDelay)
    },
  }
  const openOnPress: Press = (event) => {
    touchEvent.current = event
    ask(true, event, 0)
  }

  // Where the layer and the child are in the window, and the surface's own size, once laid out.
  const layerNode = useRef<Measurable | null>(null)
  const anchorNode = useRef<Measurable | null>(null)
  const [surfaceSize, setSurfaceSize] = useState<{ width: number; height: number } | null>(null)
  const [placed, setPlaced] = useState<AnchoredPlacement | null>(null)
  const place = useCallback(() => {
    const host = layerNode.current
    if (!host || !surfaceSize) return
    host.measureInWindow((x, y, width, height) => {
      const at = (anchorRect: AnchoredPlacement['anchorRect']) => {
        const context = { anchorRect, surfaceSize, viewport: { width, height }, isRtl: false }
        const position = computeAnchoredPosition({
          context,
          origins: getTooltipPlacementOrigins(placement, context),
          margin: TOOLTIP_MARGIN,
          gap: TOOLTIP_GAP,
        })
        setPlaced({ ...context, ...position })
      }
      // A point of the window is an anchor of no size, in the layer's coordinates.
      if (anchorPosition) {
        at(placementRect(anchorPosition.top - y, anchorPosition.left - x, 0, 0))
        return
      }
      anchorNode.current?.measureInWindow((ax, ay, aw, ah) =>
        at(placementRect(ay - y, ax - x, aw, ah))
      )
    })
  }, [surfaceSize, placement, anchorPosition])
  useEffect(() => {
    if (isShown) place()
  }, [isShown, place])
  // Closed, it is placed afresh the next time it opens.
  const [wasShown, setWasShown] = useState(isShown)
  if (wasShown !== isShown) {
    setWasShown(isShown)
    if (!isShown) {
      setPlaced(null)
      setSurfaceSize(null)
    }
  }

  const setAnchor = (node: unknown) => {
    anchorNode.current = node as Measurable | null
    assignRef(ref, node as HTMLElement | null)
  }

  const child = isValidElement(children) ? (children as ReactElement<ChildProps>) : null
  const own: ChildProps = { ...child?.props, ...forwarded }
  const isTarget = isPressTarget(own, shouldWrapDisabledChild)
  const isTitleText = typeof title === 'string'
  const accessibility = titleAccessibility(title, own, shouldDescribeChild)
  const listens = shouldOpenOnTouch && !isAtPoint
  // A child that takes no press is pressed through the target, which is then the element a screen
  // reader reaches, and is named; otherwise the target is a plain view round the child.
  const isPressedThrough = listens && isTarget
  // The child's own press handlers run first, then the tooltip's.
  const merged = Object.fromEntries(
    Object.entries(touchHandlers).map(([name, handler]) => [
      name,
      (event: SyntheticEvent) => {
        ;(own[name] as Press | undefined)?.(event)
        handler(event)
      },
    ])
  )
  const cloned =
    child &&
    cloneElement(child, {
      ...forwarded,
      ...(isPressedThrough ? {} : accessibility),
      ...(listens && !isTarget ? { ...merged, delayLongPress: enterTouchDelay } : {}),
    })

  const arrow = arrowOf(hasArrow, placed)

  return (
    <>
      {cloned && (
        <TooltipTarget
          ref={setAnchor}
          collapsable={false}
          {...(isPressedThrough
            ? {
                ...accessibility,
                ...touchHandlers,
                onClick: openOnPress,
                delayLongPress: enterTouchDelay,
              }
            : { accessible: false, disabled: true })}
        >
          {cloned}
        </TooltipTarget>
      )}
      {isShown && (
        <Portal>
          <TooltipLayer
            ref={(node: unknown) => {
              layerNode.current = node as Measurable | null
            }}
            layer={layer}
            // The layer is laid out again when the window turns: placed again then.
            onLayout={() => place()}
          >
            <TooltipSurface
              {...mergeOverrides(slotProps?.root, { style, className })}
              role="tooltip"
              placement={placed && { top: placed.top, left: placed.left }}
              bg={bg}
              borderRadius={borderRadiusProp ?? dp.borderRadius}
              data-testid={dataTestid ?? slotProps?.root?.['data-testid']}
              onLayout={({ nativeEvent }: LayoutChangeEvent) =>
                setSurfaceSize({
                  width: nativeEvent.layout.width,
                  height: nativeEvent.layout.height,
                })
              }
              onClick={(event: SyntheticEvent) => ask(false, event, 0)}
            >
              {isTitleText ? (
                <TooltipText textColor={textColorProp ?? dp.textColor}>{title}</TooltipText>
              ) : (
                title
              )}
              {arrow && (
                <TooltipArrow
                  {...mergeOverrides(slotProps?.arrow)}
                  side={arrow.side}
                  offset={arrow.offset}
                  bg={bg}
                  aria-hidden
                />
              )}
            </TooltipSurface>
          </TooltipLayer>
        </Portal>
      )}
    </>
  )
})
