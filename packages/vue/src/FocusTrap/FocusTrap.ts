import { defineComponent, h, onBeforeUnmount, onMounted, ref, watch, type SlotsType } from 'vue'
import { styled } from '../styled'
import { declare, flag } from '../props'
import { mergeOverrides } from '../overrides'
import { trapFocus } from '@gild-ui/shared/dom/trapFocus'
import { focusTrapStyles } from '@gild-ui/shared/styles/FocusTrap'
import type { FocusTrapProps, FocusTrapSlots } from './FocusTrap.types'

// The trap wrapper is theme-customizable: `theme.components.FocusTrap.styleOverrides.root`.
const FocusTrapRoot = styled('div', { name: 'FocusTrap', label: 'FocusTrap' })(focusTrapStyles)

/**
 * @description Keeps keyboard focus within its content while active. Moves focus in on activation,
 * cycles Tab / Shift+Tab at the boundaries, pulls focus back when it escapes, and restores focus to the
 * previously focused element on deactivation.
 */
export const FocusTrap = defineComponent<
  FocusTrapProps,
  Record<never, never>,
  string,
  SlotsType<FocusTrapSlots>
>(
  (props, { attrs, slots }) => {
    const root = ref<HTMLElement | null>(null)
    let release: (() => void) | undefined

    // Traps while enabled, and again with the new options when one changes; the release restores focus
    // on deactivation, on those changes and on unmount, as the web's effect does.
    const sync = () => {
      release?.()
      release = props.isEnabled && root.value ? trapFocus(root.value, props) : undefined
    }
    onMounted(sync)
    watch(
      () => [
        props.isEnabled,
        props.shouldAutoFocus,
        props.shouldTrapFocus,
        props.shouldEnforceFocus,
        props.shouldRestoreFocus,
      ],
      sync,
      { flush: 'post' }
    )
    onBeforeUnmount(() => release?.())

    // The attributes of the wrapper, read as values: the engine takes `style` as a sheet entry.
    const attributes: Readonly<Record<string, unknown>> = attrs
    return () =>
      h(
        FocusTrapRoot,
        {
          ...attributes,
          ...mergeOverrides({ style: props.style, class: attributes.class }),
          ref: root,
          tabindex: -1,
        },
        slots
      )
  },
  {
    name: 'FocusTrap',
    inheritAttrs: false,
    props: {
      ...declare('style'),
      isEnabled: { type: Boolean, default: true },
      shouldAutoFocus: flag,
      shouldTrapFocus: flag,
      shouldEnforceFocus: flag,
      shouldRestoreFocus: flag,
    },
    slots: {},
  }
)
