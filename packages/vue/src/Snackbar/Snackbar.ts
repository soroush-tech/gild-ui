import { computed, defineComponent, h, ref, watch, type SlotsType } from 'vue'
import type { SnackbarCloseReason } from '@gild-ui/shared/props/Snackbar'
import {
  snackbarActionStyles,
  snackbarAnchorDefault,
  snackbarContentShouldForwardProp,
  snackbarContentStyles,
  snackbarMessageStyles,
  snackbarRootShouldForwardProp,
  snackbarRootStyles,
} from '@gild-ui/shared/styles/Snackbar'
import { styled } from '../styled'
import { declare } from '../props'
import { mergeOverrides } from '../overrides'
import { useDefaultProps } from '../useDefaultProps'
import { Grow } from '../Grow'
import { Portal } from '../Portal'
import { useAutoHide } from './useAutoHide'
import type { SnackbarEmits, SnackbarProps, SnackbarSlots } from './Snackbar.types'

const SnackbarRoot = styled('div', {
  name: 'Snackbar',
  label: 'Snackbar',
  shouldForwardProp: snackbarRootShouldForwardProp,
})(snackbarRootStyles)

const SnackbarContent = styled('div', {
  name: 'Snackbar',
  slot: 'content',
  label: 'SnackbarContent',
  shouldForwardProp: snackbarContentShouldForwardProp,
})(snackbarContentStyles)

const SnackbarMessage = styled('div', {
  name: 'Snackbar',
  slot: 'message',
  label: 'SnackbarMessage',
})(snackbarMessageStyles)

const SnackbarAction = styled('div', {
  name: 'Snackbar',
  slot: 'action',
  label: 'SnackbarAction',
})(snackbarActionStyles)

/**
 * @description A transient message in a corner of the window, teleported. It hides itself after
 * `autoHideDuration` - the clock stops while the pointer or the focus is on it - and asks to close on
 * Escape and on a click away, `close` told why. It is a `role="status"`, announced politely, and never
 * takes the focus. Several at once do not stack: the app queues them.
 */
export const Snackbar = defineComponent<
  SnackbarProps,
  SnackbarEmits,
  string,
  SlotsType<SnackbarSlots>
>(
  (props, { attrs, emit, slots }) => {
    const defaults = useDefaultProps('Snackbar')
    const autoHideDuration = computed(
      () => props.autoHideDuration ?? defaults.value.autoHideDuration
    )
    const resumeHideDuration = computed(
      () => props.resumeHideDuration ?? defaults.value.resumeHideDuration
    )
    // Uncontrolled, it keeps its own state; with `isOpen` (or `v-model:isOpen`) it follows the prop.
    const ownOpen = ref(Boolean(props.defaultOpen))
    const isOpen = computed(() => props.isOpen ?? ownOpen.value)
    // In the tree from the moment it opens until its transition has taken it out.
    const isMounted = ref(isOpen.value)
    watch(isOpen, (open) => {
      if (open) isMounted.value = true
    })

    const close = (event: Event, reason: SnackbarCloseReason) => {
      emit('close', event, reason)
      if (reason === 'clickaway') return
      emit('update:isOpen', false)
      if (props.isOpen === undefined) ownOpen.value = false
    }

    const { pause, resume } = useAutoHide(() => ({
      isOpen: isOpen.value,
      duration: autoHideDuration.value,
      resumeDuration: resumeHideDuration.value,
      onHide: () => close(new Event('timeout'), 'timeout'),
    }))

    const content = ref<HTMLElement | null>(null)
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close(event, 'escapeKeyDown')
    }
    const handlePointerDown = (event: PointerEvent) => {
      if (!content.value?.contains(event.target as Node)) close(event, 'clickaway')
    }
    watch(
      isOpen,
      (open, _previous, onCleanup) => {
        if (!open) return
        document.addEventListener('keydown', handleKeyDown)
        document.addEventListener('pointerdown', handlePointerDown)
        onCleanup(() => {
          document.removeEventListener('keydown', handleKeyDown)
          document.removeEventListener('pointerdown', handlePointerDown)
        })
      },
      { immediate: true }
    )

    return () => {
      if (!isMounted.value) return null
      const dp = defaults.value
      const { slotProps } = props
      // Only `data-*`, `aria-*` and `class` are left: they go to the `status`, the element that is
      // announced; the class goes to the root, as the web's `className` does.
      const { class: className, ...attributes }: Readonly<Record<string, unknown>> = attrs
      const Transition = props.transition ?? Grow
      const inside = slots.default
        ? slots.default()
        : [
            h(SnackbarMessage, mergeOverrides(slotProps?.message), () => slots.message?.()),
            slots.action && h(SnackbarAction, mergeOverrides(slotProps?.action), slots.action),
          ].filter(Boolean)
      return h(Portal, { container: props.container }, () =>
        h(
          SnackbarRoot,
          {
            anchorOrigin: props.anchorOrigin ?? dp.anchorOrigin ?? snackbarAnchorDefault,
            layer: props.layer ?? dp.layer ?? 'snackbar',
            ...mergeOverrides(slotProps?.root, { style: props.style, class: className }),
          },
          () =>
            h(
              Transition,
              { isShown: isOpen.value, onExited: () => (isMounted.value = false) },
              () =>
                h(
                  SnackbarContent,
                  {
                    ...mergeOverrides(slotProps?.content),
                    ...attributes,
                    ref: content,
                    role: 'status',
                    shape: props.shape ?? dp.shape ?? 'rounded',
                    borderRadius: props.borderRadius ?? dp.borderRadius,
                    bg: props.bg ?? dp.bg,
                    textColor: props.textColor ?? dp.textColor,
                    onMouseenter: pause,
                    onMouseleave: resume,
                    onFocusin: pause,
                    onFocusout: resume,
                  },
                  () => inside
                )
            )
        )
      )
    }
  },
  {
    name: 'Snackbar',
    inheritAttrs: false,
    props: {
      ...declare(
        'shape',
        'borderRadius',
        'bg',
        'textColor',
        'autoHideDuration',
        'resumeHideDuration',
        'anchorOrigin',
        'layer',
        'container',
        'transition',
        'slotProps',
        'style'
      ),
      isOpen: { type: Boolean, default: undefined },
      defaultOpen: { type: Boolean, default: false },
    },
    emits: {
      close: () => true,
      'update:isOpen': () => true,
    },
    slots: {},
  }
)
