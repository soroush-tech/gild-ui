import {
  defineComponent,
  h,
  onBeforeUnmount,
  onMounted,
  onUpdated,
  ref,
  watch,
  type SlotsType,
} from 'vue'
import { useTheme } from '@umber-style/vue'
import { computePopoverPosition, resolveAnchorEl } from '@gild-ui/shared/dom/popoverPosition'
import { isRtl } from '@gild-ui/shared/dom/isRtl'
import type { ModalCloseReason } from '@gild-ui/shared/props/Modal'
import {
  popoverMargin,
  popoverOriginDefault,
  popoverPositionerShouldForwardProp,
  popoverPositionerStyles,
  popoverSurfaceStyles,
} from '@gild-ui/shared/styles/Popover'
import { styled } from '../styled'
import { declare } from '../props'
import { mergeOverrides } from '../overrides'
import { Modal } from '../Modal'
import { Paper } from '../Paper'
import type { PopoverEmits, PopoverProps, PopoverSlots } from './Popover.types'

// The measured, positioned wrapper. Kept transparent so the inner Paper owns the visuals - its rounded
// corners are never clipped. Hidden until first positioned.
const Positioner = styled('div', {
  name: 'Popover',
  slot: 'positioner',
  label: 'PopoverPositioner',
  shouldForwardProp: popoverPositionerShouldForwardProp,
})(popoverPositionerStyles)

const Surface = styled(Paper, { name: 'Popover', label: 'Popover' })(popoverSurfaceStyles)

/**
 * @description Positions its content next to an anchor, teleported above the page. Built on `Modal`,
 * so it inherits the portal, optional backdrop, focus management, scroll lock, and Escape/click-away
 * close - then adds anchor positioning (`anchorOrigin`/`transformOrigin`/`marginThreshold`). Its
 * template ref exposes `updatePosition()`, the web's `action`.
 */
export const Popover = defineComponent<PopoverProps, PopoverEmits, string, SlotsType<PopoverSlots>>(
  (props, { attrs, emit, expose, slots }) => {
    const theme = useTheme()
    const positioner = ref<HTMLElement | null>(null)
    const isPositioned = ref(false)

    const updatePosition = () => {
      const element = positioner.value
      if (!element) {
        return
      }
      const anchorReference = props.anchorReference ?? 'anchorEl'
      const resolved = resolveAnchorEl(props.anchorEl ?? null)
      const { anchorPosition } = props
      const positioning = computePopoverPosition({
        anchorReference,
        anchorRect:
          anchorReference === 'anchorEl' && resolved ? resolved.getBoundingClientRect() : null,
        anchorPosition:
          anchorPosition?.top != null && anchorPosition.left != null
            ? { top: anchorPosition.top, left: anchorPosition.left }
            : undefined,
        paperRect: { width: element.offsetWidth, height: element.offsetHeight },
        anchorOrigin: props.anchorOrigin ?? popoverOriginDefault,
        transformOrigin: props.transformOrigin ?? popoverOriginDefault,
        viewport: { width: window.innerWidth, height: window.innerHeight },
        // Resolve the spacing token to pixels for the (px-based) positioning math.
        marginThreshold: popoverMargin(
          theme.value,
          props.marginThreshold === undefined ? 2 : props.marginThreshold
        ),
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
      isPositioned.value = true
    }
    expose({ updatePosition })

    // Placed after every render while open, so the surface tracks late size changes, as on the web.
    const place = () => {
      if (props.open) {
        updatePosition()
      }
    }
    onMounted(place)
    onUpdated(place)

    // While open, a resize (and a scroll, with the page's scroll left unlocked) places it again.
    let release: (() => void) | undefined
    const listen = () => {
      release?.()
      release = undefined
      if (!props.open) {
        return
      }
      const withScroll = Boolean(props.disableScrollLock)
      window.addEventListener('resize', updatePosition)
      if (withScroll) {
        window.addEventListener('scroll', updatePosition, true)
      }
      release = () => {
        window.removeEventListener('resize', updatePosition)
        window.removeEventListener('scroll', updatePosition, true)
      }
    }
    onMounted(listen)
    watch(() => [props.open, props.disableScrollLock], listen)
    onBeforeUnmount(() => release?.())

    const close = (event: Event, reason: ModalCloseReason) => {
      emit('close', event, reason)
      emit('update:open', false)
    }

    return () => {
      // The surface is the popover: its own `data-*` and `aria-*` go there, as its class and `style` do.
      const { class: className, ...attributes }: Readonly<Record<string, unknown>> = attrs
      const { slotProps } = props
      return h(
        Modal,
        {
          isOpen: props.open,
          onClose: close,
          hasBackdrop: props.hasBackdrop,
          shouldKeepMounted: props.shouldKeepMounted,
          shouldLockScroll: !props.disableScrollLock,
          disableAriaHidden: props.disableAriaHidden,
          shouldAutoFocus: props.shouldAutoFocus,
          shouldTrapFocus: props.shouldTrapFocus,
          shouldEnforceFocus: props.shouldEnforceFocus,
          shouldRestoreFocus: props.shouldRestoreFocus,
          portalContainer: props.container,
          layer: props.layer ?? 'modal',
        },
        () =>
          h(
            Positioner,
            {
              ref: positioner,
              isPositioned: isPositioned.value,
              ...mergeOverrides(slotProps?.positioner),
            },
            () =>
              h(
                Surface,
                {
                  elevation: props.elevation ?? 8,
                  ...mergeOverrides(slotProps?.root, { style: props.style, class: className }),
                  ...attributes,
                },
                () => slots.default?.()
              )
          )
      )
    }
  },
  {
    name: 'Popover',
    inheritAttrs: false,
    props: {
      ...declare(
        'anchorEl',
        'anchorReference',
        'anchorPosition',
        'anchorOrigin',
        'transformOrigin',
        'elevation',
        'marginThreshold',
        'container',
        'layer',
        'slotProps',
        'style'
      ),
      open: { type: Boolean, required: true },
      hasBackdrop: { type: Boolean, default: false },
      disableScrollLock: { type: Boolean, default: false },
      disableAriaHidden: { type: Boolean, default: false },
      shouldAutoFocus: { type: Boolean, default: true },
      shouldTrapFocus: { type: Boolean, default: true },
      shouldEnforceFocus: { type: Boolean, default: true },
      shouldRestoreFocus: { type: Boolean, default: true },
      shouldKeepMounted: { type: Boolean, default: false },
    },
    emits: {
      close: () => true,
      'update:open': () => true,
    },
    slots: {},
  }
)
