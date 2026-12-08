import { defineComponent, h, onBeforeUnmount, onMounted, ref, watch, type SlotsType } from 'vue'
import { drawerPanelStyles, drawerShouldForwardProp } from '@gild-ui/shared/styles/Drawer'
import { styled } from '../styled'
import { declare } from '../props'
import { mergeOverrides } from '../overrides'
import { Paper } from '../Paper'
import { FocusTrap } from '../FocusTrap'
import type { DrawerEmits, DrawerProps, DrawerSlots } from './Drawer.types'

// The `popover` element, pinned to one edge (see `drawerPanelStyles`).
const DrawerPanel = styled('div', {
  name: 'Drawer',
  label: 'Drawer',
  shouldForwardProp: drawerShouldForwardProp,
})(drawerPanelStyles)

/**
 * @description A panel that slides in from a screen edge. It is an HTML `popover`: a
 * `DrawerToggle` opens it, and Escape or a click outside closes it - all without JavaScript,
 * so it works on a prerendered page with scripts off. With JavaScript it can be controlled with
 * `v-model:isOpen`, and it moves focus in, traps Tab and locks scroll while open.
 */
export const Drawer = defineComponent<DrawerProps, DrawerEmits, string, SlotsType<DrawerSlots>>(
  (props, { attrs, emit, slots }) => {
    const panel = ref<HTMLElement | null>(null)
    const isShown = ref(false)
    let isShownNow = false
    let closingByProp = false
    let release: (() => void) | undefined

    // Follow the browser's own open state: the toggle button, Escape and light dismiss change it.
    onMounted(() => {
      const element = panel.value!
      let escaped = false
      const handleKeyDown = (event: KeyboardEvent) => {
        escaped = event.key === 'Escape' && isShownNow
      }
      const handleToggle = (event: Event) => {
        const open = (event as ToggleEvent).newState === 'open'
        isShownNow = open
        isShown.value = open
        if (!open && !closingByProp) {
          emit('close', event, escaped ? 'escapeKey' : 'dismiss')
          emit('update:isOpen', false)
        }
        closingByProp = false
        escaped = false
      }
      const doc = element.ownerDocument
      doc.addEventListener('keydown', handleKeyDown, true)
      element.addEventListener('toggle', handleToggle)
      release = () => {
        doc.removeEventListener('keydown', handleKeyDown, true)
        element.removeEventListener('toggle', handleToggle)
      }
    })
    onBeforeUnmount(() => release?.())

    // Controlled use: `isOpen` shows or hides the popover. The browser fires `toggle` after the call
    // returns, so the new state is recorded here at once - a quick change back is not lost.
    const follow = () => {
      const { isOpen } = props
      if (isOpen === undefined || isOpen === isShownNow) return
      const element = panel.value!
      // Without the Popover API (jsdom, Safari before 17, Firefox before 125) there is nothing to
      // call: the drawer stays closed instead of throwing.
      if (typeof element.showPopover !== 'function') return
      isShownNow = isOpen
      if (isOpen) {
        element.showPopover()
      } else {
        closingByProp = true
        element.hidePopover()
      }
    }
    onMounted(follow)
    watch(() => props.isOpen, follow, { flush: 'post' })

    // Lock the page's scroll while open.
    let unlock: (() => void) | undefined
    watch(
      () => [isShown.value, props.shouldLockScroll] as const,
      ([shown, shouldLockScroll]) => {
        unlock?.()
        unlock = undefined
        if (!shown || !shouldLockScroll) return
        const { body } = panel.value!.ownerDocument
        const previous = body.style.overflow
        body.style.overflow = 'hidden'
        unlock = () => {
          body.style.overflow = previous
        }
      }
    )
    onBeforeUnmount(() => unlock?.())

    return () => {
      const attributes: Readonly<Record<string, unknown>> = attrs
      return h(
        DrawerPanel,
        {
          ...attributes,
          ref: panel,
          id: props.id,
          popover: 'auto',
          anchor: props.anchor ?? 'left',
          duration: props.transitionDuration ?? 225,
          hasBackdrop: props.hasBackdrop,
          ...mergeOverrides({ style: props.style, class: attributes.class }),
        },
        () =>
          h(
            Paper,
            { elevation: props.elevation ?? 16, width: '100%', height: '100%', overflow: 'auto' },
            () =>
              h(
                FocusTrap,
                {
                  isEnabled: isShown.value,
                  shouldAutoFocus: props.shouldAutoFocus,
                  shouldTrapFocus: props.shouldTrapFocus,
                  shouldEnforceFocus: false,
                  shouldRestoreFocus: props.shouldRestoreFocus,
                },
                () => slots.default?.()
              )
          )
      )
    }
  },
  {
    name: 'Drawer',
    inheritAttrs: false,
    props: {
      ...declare('anchor', 'elevation', 'transitionDuration', 'style'),
      id: { type: String, required: true },
      isOpen: { type: Boolean, default: undefined },
      hasBackdrop: { type: Boolean, default: true },
      shouldLockScroll: { type: Boolean, default: true },
      shouldAutoFocus: { type: Boolean, default: true },
      shouldTrapFocus: { type: Boolean, default: true },
      shouldRestoreFocus: { type: Boolean, default: true },
    },
    emits: {
      close: () => true,
      'update:isOpen': () => true,
    },
    slots: {},
  }
)
