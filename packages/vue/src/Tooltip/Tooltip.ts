import {
  cloneVNode,
  computed,
  defineComponent,
  h,
  inject,
  onBeforeUnmount,
  onMounted,
  onUpdated,
  ref,
  useId,
  watch,
  watchEffect,
  type ComponentPublicInstance,
  type SlotsType,
} from 'vue'
import { useStyleValue, useTheme } from '@umber-style/vue'
import { keep } from '@umber-style/rtl'
import { placeAnchoredSurface, type PlacementContext } from '@gild-ui/shared/dom/anchoredPlacement'
import {
  TOOLTIP_GAP,
  TOOLTIP_MARGIN,
  createTooltipDelays,
  getThemeTooltipGroup,
  getTooltipArrow,
  getTooltipChildName,
  getTooltipDescribedBy,
  getTooltipPlacementOrigins,
  hasTooltipTitle,
  isSameTooltipArrow,
  isTooltipKeyboardFocus,
  type TooltipArrowState,
  type TooltipDelayState,
} from '@gild-ui/shared/dom/tooltip'
import {
  tooltipArrowShouldForwardProp,
  tooltipArrowStyles,
  tooltipDescriptionStyles,
  tooltipSurfaceShouldForwardProp,
  tooltipSurfaceStyles,
  tooltipTargetStyles,
} from '@gild-ui/shared/styles/Tooltip'
import { styled } from '../styled'
import { declare, flag } from '../props'
import { mergeOverrides } from '../overrides'
import { useDefaultProps } from '../useDefaultProps'
import { Portal } from '../Portal'
import { TooltipGroupContext } from './TooltipGroupContext'
import { elementOf, firstElement, isDisabled } from './element'
import type { TooltipEmits, TooltipProps, TooltipSlots } from './Tooltip.types'

const TooltipSurface = styled('div', {
  name: 'Tooltip',
  label: 'Tooltip',
  shouldForwardProp: tooltipSurfaceShouldForwardProp,
})(tooltipSurfaceStyles(keep))

// The text a persistent description points at: there for assistive technology, not to be seen.
const TooltipDescription = styled('span', { label: 'TooltipDescription' })(tooltipDescriptionStyles)

// A disabled control sends no pointer events of its own, so the tooltip listens on this.
const TooltipTarget = styled('span', { label: 'TooltipTarget' })(tooltipTargetStyles)

// The arrow sticks out of the edge of the tooltip that faces the child, `offset` along it: a live
// value, so an arrow that moves with the tooltip is no new class.
const TooltipArrow = styled('span', {
  name: 'Tooltip',
  slot: 'arrow',
  label: 'TooltipArrow',
  shouldForwardProp: tooltipArrowShouldForwardProp,
})(tooltipArrowStyles(keep))

type Reference = Element | ComponentPublicInstance | null

/**
 * @description A short description of one child, shown on hover, keyboard focus and a long touch -
 * a `role="tooltip"` in a `Portal`, placed beside its child and flipped for want of room. The child
 * is named by it (`aria-label`) or described by it (`aria-describedby`, with `shouldDescribeChild`).
 * It opens and closes after their delays, stays open while the pointer is on the tooltip itself,
 * closes on Escape, and never takes or traps the focus. Its template ref exposes `element`, the
 * element it is about.
 */
export const Tooltip = defineComponent<TooltipProps, TooltipEmits, string, SlotsType<TooltipSlots>>(
  (props, { attrs, emit, expose, slots }) => {
    const defaults = useDefaultProps('Tooltip')
    const theme = useTheme()
    const id = useId()
    const descriptionId = `${id}-description`
    const nearestGroup = inject(TooltipGroupContext, null)

    const resolved = computed(() => {
      const dp = defaults.value
      return {
        placement: props.placement ?? dp.placement ?? 'top',
        hasArrow: props.hasArrow ?? dp.hasArrow ?? false,
        shouldDescribeChild: props.shouldDescribeChild ?? dp.shouldDescribeChild ?? false,
        isDescriptionPersistent:
          props.isDescriptionPersistent ?? dp.isDescriptionPersistent ?? false,
        isInteractive: props.isInteractive ?? dp.isInteractive ?? true,
        shouldWrapDisabledChild:
          props.shouldWrapDisabledChild ?? dp.shouldWrapDisabledChild ?? true,
        layer: props.layer ?? dp.layer ?? 'tooltip',
        borderRadius: props.borderRadius ?? dp.borderRadius,
        bg: props.bg ?? dp.bg,
        textColor: props.textColor ?? dp.textColor,
        enterDelay: props.enterDelay ?? dp.enterDelay ?? 100,
        leaveDelay: props.leaveDelay ?? dp.leaveDelay ?? 0,
        enterTouchDelay: props.enterTouchDelay ?? dp.enterTouchDelay ?? 700,
        leaveTouchDelay: props.leaveTouchDelay ?? dp.leaveTouchDelay ?? 1500,
        shouldOpenOnHover: props.shouldOpenOnHover ?? dp.shouldOpenOnHover ?? true,
        shouldOpenOnFocus: props.shouldOpenOnFocus ?? dp.shouldOpenOnFocus ?? true,
        shouldOpenOnTouch: props.shouldOpenOnTouch ?? dp.shouldOpenOnTouch ?? true,
        skipDelayDuration: dp.skipDelayDuration ?? 0,
      }
    })

    // Its own state, or its owner's: `v-model:isOpen`, or `isOpen` with the `open` and `close` events.
    const own = ref(props.defaultOpen ?? false)
    const isOpen = computed(() => props.isOpen ?? own.value)
    // At a point, nothing of the child or of the tooltip itself opens or closes it: `isOpen` does.
    const isAtPoint = computed(() => props.anchorPosition !== undefined)
    const hasTitle = computed(() => slots.title !== undefined || hasTooltipTitle(props.title))
    const isShown = computed(() => isOpen.value && hasTitle.value)

    // In a group, one that opens just after another closed - or while one is open - needs no delay,
    // and the one still showing closes. A tooltip the app controls is left out of it.
    const group = computed(() => {
      if (nearestGroup) return nearestGroup.value
      const window = resolved.value.skipDelayDuration
      return window > 0 ? getThemeTooltipGroup<Event>(theme.value, window) : null
    })
    const delays = createTooltipDelays<Event>(
      (): TooltipDelayState<Event> => ({
        isOpen: isOpen.value,
        isOpenProp: props.isOpen,
        isAtPoint: isAtPoint.value,
        onOpen: (event) => {
          emit('update:isOpen', true)
          emit('open', event)
        },
        onClose: (event) => {
          emit('update:isOpen', false)
          emit('close', event)
        },
        group: group.value,
      }),
      (next) => {
        own.value = next
      }
    )
    const { ask, closeNow } = delays
    watchEffect((onCleanup) => {
      const current = group.value
      if (current === null || props.isOpen !== undefined || !isOpen.value) return
      current.open(closeNow)
      onCleanup(() => current.release(closeNow))
    })
    const getEnterDelay = () =>
      props.isOpen === undefined && group.value?.shouldSkipDelay() ? 0 : resolved.value.enterDelay

    // Escape closes it at once, wherever the focus is.
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') ask(false, event, 0)
    }
    watch(
      isOpen,
      (open) => {
        if (open) document.addEventListener('keydown', handleEscape)
        else document.removeEventListener('keydown', handleEscape)
      },
      { immediate: true }
    )
    onBeforeUnmount(() => {
      delays.clear()
      document.removeEventListener('keydown', handleEscape)
    })

    const childHandlers = {
      onMouseenter: (event: MouseEvent) => {
        if (resolved.value.shouldOpenOnHover) ask(true, event, getEnterDelay())
      },
      onMouseleave: (event: MouseEvent) => {
        if (resolved.value.shouldOpenOnHover) ask(false, event, resolved.value.leaveDelay)
      },
      onFocus: (event: FocusEvent) => {
        if (resolved.value.shouldOpenOnFocus && isTooltipKeyboardFocus(event.target))
          ask(true, event, getEnterDelay())
      },
      onBlur: (event: FocusEvent) => {
        if (resolved.value.shouldOpenOnFocus) ask(false, event, resolved.value.leaveDelay)
      },
      onTouchstart: (event: TouchEvent) => {
        if (resolved.value.shouldOpenOnTouch) ask(true, event, resolved.value.enterTouchDelay)
      },
      onTouchend: (event: TouchEvent) => {
        if (resolved.value.shouldOpenOnTouch) ask(false, event, resolved.value.leaveTouchDelay)
      },
      onTouchcancel: (event: TouchEvent) => {
        if (resolved.value.shouldOpenOnTouch) ask(false, event, resolved.value.leaveTouchDelay)
      },
      // A press of the child closes it, as a native `title` goes away. A touch is left to its long
      // press, which would otherwise be closed as it starts.
      onPointerdown: (event: PointerEvent) => {
        if (event.pointerType !== 'touch') ask(false, event, 0)
      },
    }
    // On the tooltip: a pointer that has moved onto it keeps it open, and closes it as it leaves.
    const surfaceHandlers = {
      onMouseenter: () => {
        if (resolved.value.shouldOpenOnHover) delays.clear()
      },
      onMouseleave: (event: MouseEvent) => {
        if (resolved.value.shouldOpenOnHover) ask(false, event, resolved.value.leaveDelay)
      },
    }

    // The element it is placed against: the child, or the wrapper of a disabled one.
    const anchor = ref<Reference>(null)
    const surface = ref<Reference>(null)
    expose({
      get element() {
        return elementOf(anchor.value)
      },
    })

    const arrow = ref<TooltipArrowState | null>(null)
    const arrowOffset = useStyleValue(0, 'px')
    const place = () => {
      if (!isShown.value) return
      const placed = placeAnchoredSurface({
        // A tooltip at a point goes by the point alone, whatever child it has.
        anchor: isAtPoint.value ? null : elementOf(anchor.value),
        point: props.anchorPosition,
        surface: elementOf(surface.value),
        getOrigins: (context: PlacementContext) =>
          getTooltipPlacementOrigins(resolved.value.placement, context),
        margin: TOOLTIP_MARGIN,
        gap: TOOLTIP_GAP,
      })
      if (!placed || !resolved.value.hasArrow) return
      const next = getTooltipArrow(placed)
      if (isSameTooltipArrow(arrow.value, next)) return
      arrow.value = next
      arrowOffset.value = next.offset
    }
    // Placed after every render while shown, so the surface tracks a change of its content, and again
    // on resize and on any scroll.
    onMounted(place)
    onUpdated(place)
    // Listens while shown; the cleanup runs as it hides and as the component unmounts.
    watch(
      isShown,
      (shown, _, onCleanup) => {
        if (!shown) return
        window.addEventListener('resize', place)
        window.addEventListener('scroll', place, true)
        onCleanup(() => {
          window.removeEventListener('resize', place)
          window.removeEventListener('scroll', place, true)
        })
      },
      { immediate: true }
    )

    return () => {
      // The surface takes `class` and `data-testid`; every other attribute goes on to the child.
      const {
        'data-testid': dataTestid,
        class: className,
        ...forwarded
      }: Readonly<Record<string, unknown>> = attrs
      const settings = resolved.value
      const shown = isShown.value
      const child = firstElement(slots.default?.())
      const childProps: Record<string, unknown> = child?.props ?? {}
      const own = { ...childProps, ...forwarded }
      // A disabled control sends no pointer events, so the tooltip is placed against, and listens on,
      // a wrapper of its own.
      const isChildDisabled = settings.shouldWrapDisabledChild && isDisabled(own.disabled)
      const hasPersistentDescription =
        child !== undefined &&
        settings.shouldDescribeChild &&
        settings.isDescriptionPersistent &&
        hasTitle.value
      const ariaProps = settings.shouldDescribeChild
        ? {
            'aria-describedby': getTooltipDescribedBy({
              own:
                [childProps['aria-describedby'], forwarded['aria-describedby']]
                  .filter(Boolean)
                  .join(' ') || undefined,
              id,
              descriptionId,
              isShown: shown,
              isPersistent: hasPersistentDescription,
            }),
          }
        : getTooltipChildName(props.title, own)
      const isListening = !isChildDisabled && !isAtPoint.value
      const cloned =
        child &&
        cloneVNode(
          child,
          {
            ...forwarded,
            ...(isListening ? childHandlers : {}),
            ...ariaProps,
            ...(isChildDisabled ? {} : { ref: anchor }),
          },
          true
        )
      const title = () => slots.title?.() ?? props.title
      const { slotProps, slots: elements } = props
      return [
        isChildDisabled && !isAtPoint.value
          ? h(TooltipTarget, { ref: anchor, ...childHandlers }, () => cloned)
          : cloned,
        hasPersistentDescription ? h(TooltipDescription, { id: descriptionId }, title) : null,
        shown
          ? h(Portal, null, () =>
              h(
                TooltipSurface,
                {
                  ...mergeOverrides(slotProps?.root, { style: props.style, class: className }),
                  as: elements?.root,
                  ref: surface,
                  id,
                  role: 'tooltip',
                  layer: settings.layer,
                  isInteractive: settings.isInteractive,
                  borderRadius: settings.borderRadius,
                  bg: settings.bg,
                  textColor: settings.textColor,
                  'data-testid': dataTestid ?? slotProps?.root?.['data-testid'],
                  ...(isAtPoint.value || !settings.isInteractive ? {} : surfaceHandlers),
                },
                () => [
                  title(),
                  settings.hasArrow && arrow.value
                    ? h(TooltipArrow, {
                        ...mergeOverrides(slotProps?.arrow),
                        as: elements?.arrow,
                        side: arrow.value.side,
                        offset: arrowOffset,
                        'aria-hidden': 'true',
                      })
                    : null,
                ]
              )
            )
          : null,
      ]
    }
  },
  {
    name: 'Tooltip',
    inheritAttrs: false,
    props: {
      ...declare(
        'anchorPosition',
        'title',
        'placement',
        'enterDelay',
        'leaveDelay',
        'enterTouchDelay',
        'leaveTouchDelay',
        'borderRadius',
        'bg',
        'textColor',
        'layer',
        'slots',
        'slotProps',
        'style'
      ),
      hasArrow: flag,
      shouldDescribeChild: flag,
      isDescriptionPersistent: flag,
      isOpen: flag,
      defaultOpen: flag,
      shouldWrapDisabledChild: flag,
      isInteractive: flag,
      shouldOpenOnHover: flag,
      shouldOpenOnFocus: flag,
      shouldOpenOnTouch: flag,
    },
    emits: {
      open: () => true,
      close: () => true,
      'update:isOpen': () => true,
    },
    slots: {},
  }
)
