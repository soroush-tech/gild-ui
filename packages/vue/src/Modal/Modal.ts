import {
  defineComponent,
  h,
  onBeforeUnmount,
  onMounted,
  ref,
  Teleport,
  watch,
  type SlotsType,
} from 'vue'
import { ThemeScope } from '@umber-style/vue'
import { styled } from '../styled'
import { declare, flag, type SharedProps, type Slot } from '../props'
import { mergeOverrides } from '../overrides'
import { ViewRoot } from '../View/ViewRoot'
import { trapFocus } from './FocusTrap'
import { ModalManager, type ManagedModal } from '../../../react/src/Modal/ModalManager'
import { createShouldForwardProp } from '@soroush.tech/styled-system/should-forward-prop'
import type { StyleTheme, Theme } from '../../../react/src/theme/themes'
import type {
  ModalCloseReason,
  ModalProps as SharedModalProps,
  ModalScroll,
} from '../../../react/src/Modal/Modal.types'

export type {
  ModalCloseReason,
  ModalOwnerState,
  ModalScroll,
  ModalSlot,
  ModalThemeConfig,
} from '../../../react/src/Modal/Modal.types'

/** The props of `Modal`: the shared props of `@gild-ui/react` without the content, which is the default slot. */
export type ModalProps = SharedProps<SharedModalProps>

/** The slots of the `Modal` component: the content. */
export interface ModalSlots {
  default?: Slot
}

/** What a `Modal` emits: `close` on Escape (top modal only) or a backdrop click, and `update:isOpen` for `v-model:isOpen`, with `false`. */
export type ModalEmits = {
  close: (event: Event, reason: ModalCloseReason) => true
  'update:isOpen': (isOpen: boolean) => true
}

const shouldForwardProp = createShouldForwardProp(['scroll', 'layer'])

const ModalRoot = styled(ViewRoot, { name: 'Modal', label: 'Modal', shouldForwardProp })(
  ({
    theme,
    scroll,
    layer,
  }: {
    theme: StyleTheme
    scroll: ModalScroll
    layer: keyof Theme['zOrder']
  }) => ({
    position: 'fixed',
    inset: 0,
    zIndex: theme.zOrder[layer],
    display: 'flex',
    // The Backdrop is `position: fixed`, so it stays a full-viewport scrim and is
    // unaffected by this flex layout regardless of scroll mode.
    ...(scroll === 'paper'
      ? // Centre the content; it scrolls within the consumer's surface.
        { alignItems: 'center', justifyContent: 'center' }
      : // The root itself scrolls. `margin: auto` centres short content but collapses
        // instead of clipping when the content is taller than the viewport.
        {
          flexDirection: 'column',
          overflowY: 'auto',
          '& > :not([aria-hidden="true"])': { margin: 'auto' },
        }),
  })
)

// Full-viewport scrim. Sits behind the modal content (z-index -1) and is purely
// visual: `pointer-events: none` lets wheel and click pass through to the modal
// root, so the root (the scroll container in `scroll="body"`) handles both.
const BackdropRoot = styled(ViewRoot, { name: 'Backdrop', label: 'Backdrop' })({
  position: 'fixed',
  inset: 0,
  zIndex: -1,
  pointerEvents: 'none',
})

// The trap wrapper is theme-customizable: `theme.components.FocusTrap.styleOverrides.root`.
// `outline: none` stays the base since the wrapper itself is focused only as a programmatic fallback.
const FocusTrapRoot = styled('div', { name: 'FocusTrap', label: 'FocusTrap' })({
  outline: 'none',
})

// Modals never open during SSR, so a single client-side instance is shared.
const modalManager = new ModalManager()

const resolveContainer = (container: ModalProps['portalContainer']): HTMLElement | null =>
  (typeof container === 'function' ? container() : container) ?? null

/**
 * @description Accessible overlay primitive: teleports its content, dims the page, traps focus, locks
 * scroll, and closes on Escape or backdrop click. The content is the default slot.
 */
export const Modal = defineComponent<ModalProps, ModalEmits, string, SlotsType<ModalSlots>>(
  (props, { attrs, emit, slots }) => {
    const root = ref<HTMLElement | null>(null)
    const trap = ref<HTMLElement | null>(null)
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
      const content = trap.value
      if (!props.isOpen || !element || !content) {
        return
      }
      const registered = { mount: element, modalRef: element }
      modal = registered
      const container = resolveContainer(props.portalContainer) ?? element.ownerDocument.body
      modalManager.add(registered, container, props.disableAriaHidden)
      modalManager.mount(registered, { disableScrollLock: !props.shouldLockScroll })
      const releaseFocus = trapFocus(content, props)
      release = () => {
        releaseFocus()
        modalManager.remove(registered)
      }
    }
    onMounted(sync)
    watch(
      () => [
        props.isOpen,
        props.portalContainer,
        props.shouldLockScroll,
        props.disableAriaHidden,
        props.shouldAutoFocus,
        props.shouldTrapFocus,
        props.shouldEnforceFocus,
        props.shouldRestoreFocus,
      ],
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
            props.hasBackdrop && h(BackdropRoot, { bg: 'backdrop', 'aria-hidden': true }),
            h(FocusTrapRoot, { ref: trap, tabindex: -1 }, () => slots.default?.()),
          ].filter(Boolean)
      )

      if (!props.shouldUsePortal) {
        return content
      }
      return typeof document === 'undefined'
        ? null
        : h(
            Teleport,
            { to: resolveContainer(props.portalContainer) ?? document.body },
            h(ThemeScope, null, () => content)
          )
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
