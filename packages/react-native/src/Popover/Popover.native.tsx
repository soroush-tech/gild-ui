import { useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react'
import type { LayoutChangeEvent } from 'react-native'
import { createShouldForwardProp } from '@soroush.tech/styled-system/should-forward-prop'
import {
  computePopoverPosition,
  resolveAnchorEl,
  type AnchorRect,
  type PositioningStyle,
} from '@gild-ui/shared/dom/popoverPosition'
import { popoverMargin, popoverOriginDefault } from '@gild-ui/shared/styles/Popover'
import { getSurfaceRadius } from '@gild-ui/core/utils'
import type { StyleTheme, Theme } from '@gild-ui/shared/theme/themes'
import { mergeOverrides } from '../platform/overrides'
import { styled } from '@gild-ui/react-core/style/styled'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import type { PopoverProps } from '@gild-ui/react-core/Popover/Popover.types'
import { Paper } from '../Paper'
import { Portal } from '../Portal'

// The phone's Popover, over the same props as the web's. A phone has no document: it is drawn into the
// app's `PortalHost`, over the screens, as a layer the size of the host. The anchor is measured where it
// sits in the window (`measureInWindow`), and so is the layer, so the surface is placed in the layer's
// coordinates by the web's own placement (`computePopoverPosition`): the origins, the flip to the other
// side when there is no room, the margin to the edges. A press outside the surface closes it
// (`'backdropClick'`). What a document does for the web's Modal (scroll lock, `aria-hidden` on the page,
// focus trap and restore, `container`) the props that name it are accepted and not used.

/** A native view, measured where it sits in the window. */
interface Measurable {
  measureInWindow: (callback: (x: number, y: number, width: number, height: number) => void) => void
}

const PopoverLayer = styled('div', {
  label: 'PopoverLayer',
  shouldForwardProp: createShouldForwardProp(['layer', 'isHidden']),
})<{ layer: keyof Theme['zOrder']; isHidden: boolean; onLayout: () => void }>(
  ({ theme, layer, isHidden }) => ({
    position: 'absolute' as const,
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: theme.zOrder[layer],
    ...(isHidden ? { display: 'none' as const } : {}),
  })
)

// Over the whole layer, behind the surface: a press on it is a press outside the popover.
const PopoverBackdrop = styled('button', {
  label: 'PopoverBackdrop',
  shouldForwardProp: createShouldForwardProp(['hasBackdrop']),
})(({ theme, hasBackdrop }: { theme: StyleTheme; hasBackdrop: boolean }) => ({
  position: 'absolute' as const,
  top: 0,
  right: 0,
  bottom: 0,
  left: 0,
  backgroundColor: hasBackdrop ? theme.background.backdrop : 'transparent',
}))

// The measured, placed wrapper, transparent so the Paper inside owns the look. Hidden until placed.
const Positioner = styled('div', {
  name: 'Popover',
  slot: 'positioner',
  label: 'PopoverPositioner',
  shouldForwardProp: createShouldForwardProp(['placement']),
})<{ placement: PositioningStyle | null; onLayout: (event: LayoutChangeEvent) => void }>(
  ({ placement }) => ({
    position: 'absolute' as const,
    ...(placement === null ? { opacity: 0 } : {}),
    // A coordinate the placement leaves out (`anchorReference="none"`) is not written: on a phone a
    // key that is `undefined` replaces an earlier value.
    ...(placement?.top == null ? {} : { top: placement.top }),
    ...(placement?.left == null ? {} : { left: placement.left }),
    // The placement's origin is CSS text (`'12px 0px'`); a phone takes it as a list of exactly three
    // points, x, y and z, and throws on two.
    ...(placement
      ? { transformOrigin: [...placement.transformOrigin.split(' ').map(Number.parseFloat), 0] }
      : {}),
  })
)

// The surface: a phone has no `calc()` or `vw`, so it is kept inside the layer by its size; content
// that may be taller scrolls in a `ScrollView` of the app's. It draws the shadow, so it does not cut off
// its content: iOS draws no shadow outside a view that clips. The view inside it does.
const Surface = styled(Paper, { name: 'Popover', label: 'Popover' })({
  minWidth: 16,
  minHeight: 16,
  maxWidth: '100%',
  maxHeight: '100%',
})

// Inside the surface, the content cut off to the surface's corners and kept inside its size.
const SurfaceClip = styled('div', {
  label: 'PopoverClip',
  shouldForwardProp: createShouldForwardProp(['radius']),
})(({ radius }: { radius: number | string }) => ({
  flexShrink: 1,
  overflow: 'hidden' as const,
  borderRadius: radius,
}))

/** The corner radius a style gives, the last one written; none when it gives none. */
const radiusIn = (style: unknown): number | undefined => {
  if (Array.isArray(style))
    return style.reduce<number | undefined>((found, item) => radiusIn(item) ?? found, undefined)
  if (typeof style === 'object' && style !== null && 'borderRadius' in style)
    return typeof style.borderRadius === 'number' ? style.borderRadius : undefined
  return undefined
}

// The platform gives a press outside no event of the web's: the close is the one `onClose` is told of.
const closeEvent = () => new Event('backdropClick')

/**
 * @description Places its content next to an anchor - a view measured in the window - over the
 * screens, through the app's `PortalHost`. A press outside the surface closes it.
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
  action,
  slotProps,
  style,
  className,
  hasBackdrop = false,
  shouldKeepMounted = false,
  layer = 'modal',
  // What a document does: accepted and not used on a phone.
  container: _container,
  disableScrollLock: _disableScrollLock,
  disableAriaHidden: _disableAriaHidden,
  shouldAutoFocus: _shouldAutoFocus,
  shouldTrapFocus: _shouldTrapFocus,
  shouldEnforceFocus: _shouldEnforceFocus,
  shouldRestoreFocus: _shouldRestoreFocus,
  ...rest
}: Readonly<PopoverProps>) {
  const theme = useTheme()
  const layerNode = useRef<Measurable | null>(null)
  const [paper, setPaper] = useState<{ width: number; height: number } | null>(null)
  const [placement, setPlacement] = useState<PositioningStyle | null>(null)

  const anchorTop = anchorPosition?.top
  const anchorLeft = anchorPosition?.left
  const margin = popoverMargin(theme, marginThreshold)

  const updatePosition = useCallback(() => {
    const host = layerNode.current
    if (!host || !paper) return
    host.measureInWindow((x, y, width, height) => {
      const place = (anchorRect: AnchorRect | null) =>
        setPlacement(
          computePopoverPosition({
            anchorReference,
            anchorRect,
            // A point of the window, in the layer's coordinates.
            anchorPosition:
              anchorTop != null && anchorLeft != null
                ? { top: anchorTop - y, left: anchorLeft - x }
                : undefined,
            paperRect: paper,
            anchorOrigin,
            transformOrigin,
            viewport: { width, height },
            marginThreshold: margin,
          })
        )
      // On a phone the anchor is a native view (its ref), which the web's types name an element.
      const anchor = anchorReference === 'anchorEl' ? resolveAnchorEl(anchorEl) : null
      if (anchor === null) {
        place(null)
        return
      }
      ;(anchor as unknown as Measurable).measureInWindow((ax, ay, aw, ah) =>
        place({ top: ay - y, left: ax - x, width: aw, height: ah })
      )
    })
  }, [
    paper,
    anchorEl,
    anchorReference,
    anchorTop,
    anchorLeft,
    anchorOrigin,
    transformOrigin,
    margin,
  ])

  useEffect(() => {
    if (open) updatePosition()
  }, [open, updatePosition])

  useImperativeHandle(action, () => ({ updatePosition }), [updatePosition])

  if (!open && !shouldKeepMounted) return null

  const surfaceProps = mergeOverrides(slotProps?.root, { style, className })
  // The surface's corners, which its content is cut off to: a style's (a Select's), else a Paper's.
  const radius = radiusIn(surfaceProps.style) ?? getSurfaceRadius(theme)
  return (
    <Portal>
      <PopoverLayer
        // On a phone the ref is the native view, which the web's types name an element.
        ref={(node: HTMLDivElement | null) => {
          layerNode.current = node as unknown as Measurable | null
        }}
        layer={layer}
        isHidden={!open}
        // The layer is laid out again when the window turns: placed again then.
        onLayout={() => updatePosition()}
      >
        <PopoverBackdrop
          aria-hidden
          hasBackdrop={hasBackdrop}
          onClick={() => onClose?.(closeEvent(), 'backdropClick')}
        />
        <Positioner
          placement={placement}
          onLayout={({ nativeEvent }: LayoutChangeEvent) =>
            setPaper({ width: nativeEvent.layout.width, height: nativeEvent.layout.height })
          }
          {...mergeOverrides(slotProps?.positioner)}
        >
          {/* The surface is the popover: its own `data-*` and `aria-*` go there, as its `style` does. */}
          <Surface elevation={elevation} {...surfaceProps} {...rest}>
            <SurfaceClip radius={radius}>{children}</SurfaceClip>
          </Surface>
        </Positioner>
      </PopoverLayer>
    </Portal>
  )
}
