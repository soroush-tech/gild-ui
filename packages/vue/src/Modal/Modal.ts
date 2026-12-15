import { defineComponent, h, onBeforeUnmount, onMounted, ref, watch, type SlotsType } from 'vue'
import { styled } from '../styled'
import { declare, flag } from '../props'
import { mergeOverrides } from '../overrides'
import { ViewRoot } from '../View/ViewRoot'
import { Backdrop } from '../Backdrop'
import { FocusTrap } from '../FocusTrap'
import { Portal } from '../Portal'
import { ModalManager, type ManagedModal } from '@gild-ui/shared/dom/ModalManager'
import { resolveContainer } from '@gild-ui/shared/dom/resolveContainer'
import { modalRootStyles, modalShouldForwardProp } from '@gild-ui/shared/styles/Modal'
import type { ModalCloseReason } from '@gild-ui/shared/props/Modal'
import type { ModalEmits, ModalProps, ModalSlots } from './Modal.types'

const ModalRoot = styled(ViewRoot, {
  name: 'Modal',
  label: 'Modal',
  shouldForwardProp: modalShouldForwardProp,
})(modalRootStyles)

// Modals never open during SSR, so a single client-side instance is shared.
const modalManager = new ModalManager()

/**
 * @description Accessible overlay primitive: teleports its content, dims the page, traps focus, locks
 * scroll, and closes on Escape or backdrop click. The content is the default slot.
 */
export const Modal = defineComponent<ModalProps, ModalEmits, string, SlotsType<ModalSlots>>(
  (props, { attrs, emit, slots }) => {
    const root = ref<HTMLElement | null>(null)
    let modal: ManagedModal | undefined
    let release: (() => void) | undefined

    const isTopModal = () => modal !== undefined && modalManager.isTopModal(modal)

    // Registers the modal while open and again when the container or the scroll lock changes; the
    // release deregisters it on close, on those changes and on unmount, so the scroll lock and the
    // `aria-hidden` of the page always track the current target.
    const sync = () => {
      release?.()
      release = undefined
      const element = root.value
      if (!props.isOpen || !element) {
        return
      }
      const registered = { mount: element, modalRef: element }
      modal = registered
      const container = resolveContainer(props.portalContainer) ?? element.ownerDocument.body
      modalManager.add(registered, container, props.disableAriaHidden)
      modalManager.mount(registered, { disableScrollLock: !props.shouldLockScroll })
      release = () => modalManager.remove(registered)
    }
    onMounted(sync)
    watch(
      () => [props.isOpen, props.portalContainer, props.shouldLockScroll, props.disableAriaHidden],
      sync,
      { flush: 'post' }
    )
    onBeforeUnmount(() => release?.())

    const close = (event: Event, reason: ModalCloseReason) => {
      emit('close', event, reason)
      emit('update:isOpen', false)
    }

    // The backdrop is `pointer-events: none`, so a click on the dimmed area lands on the root itself.
    // Closing only when target === currentTarget keeps clicks on the content (a descendant) from
    // dismissing the modal.
    const handleClick = (event: MouseEvent) => {
      if (event.target === event.currentTarget) {
        close(event, 'backdropClick')
      }
    }

    const handleKeydown = (event: KeyboardEvent) => {
      // An IME still composing reports `isComposing` - wait for it to settle.
      if (event.key !== 'Escape' || event.isComposing || !isTopModal()) {
        return
      }
      // Swallow it so a body-level Escape listener doesn't also fire.
      event.stopPropagation()
      close(event, 'escapeKey')
    }

    return () => {
      const { isOpen, scroll = 'paper', layer = 'modal', style } = props
      // Its `data-*`, `aria-*` and class: its only slot is the root, so it takes no `slotProps`.
      const attributes: Readonly<Record<string, unknown>> = attrs
      if (!props.shouldKeepMounted && !isOpen) {
        return null
      }

      const content = h(
        ModalRoot,
        {
          ...attributes,
          scroll,
          layer,
          // role="presentation" tells assistive tech the wrapper itself isn't interactive.
          role: 'presentation',
          onKeydown: handleKeydown,
          onClick: handleClick,
          ref: root,
          ...mergeOverrides({ style, class: attributes.class }),
        },
        () =>
          [
            props.hasBackdrop && h(Backdrop, { 'aria-hidden': true }),
            h(
              FocusTrap,
              {
                isEnabled: isOpen,
                shouldAutoFocus: props.shouldAutoFocus,
                shouldTrapFocus: props.shouldTrapFocus,
                shouldEnforceFocus: props.shouldEnforceFocus,
                shouldRestoreFocus: props.shouldRestoreFocus,
              },
              () => slots.default?.()
            ),
          ].filter(Boolean)
      )

      return props.shouldUsePortal
        ? h(Portal, { container: props.portalContainer }, () => content)
        : content
    }
  },
  {
    name: 'Modal',
    inheritAttrs: false,
    props: {
      ...declare('portalContainer', 'scroll', 'layer', 'style'),
      isOpen: { type: Boolean, required: true },
      hasBackdrop: { type: Boolean, default: true },
      shouldKeepMounted: { type: Boolean, default: false },
      shouldUsePortal: { type: Boolean, default: true },
      shouldLockScroll: { type: Boolean, default: true },
      disableAriaHidden: { type: Boolean, default: false },
      shouldAutoFocus: flag,
      shouldTrapFocus: flag,
      shouldEnforceFocus: flag,
      shouldRestoreFocus: flag,
    },
    emits: {
      close: () => true,
      'update:isOpen': () => true,
    },
    slots: {},
  }
)
