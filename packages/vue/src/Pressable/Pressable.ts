import { defineComponent, h, type SlotsType } from 'vue'
import { useTheme } from '@umber-style/vue'
import { styled } from '../styled'
import { declare, flag } from '../props'
import { mergeOverrides } from '../overrides'
import { useDefaultProps } from '../useDefaultProps'
import { getAnchorRel } from '@gild-ui/core/utils'
import { themeDefault } from '@gild-ui/core/theme'
import {
  pressableShouldForwardProp,
  pressableStyles,
  pressableSystemProps,
} from '@gild-ui/shared/styles/Pressable'
import type { PressableEmits, PressableProps, PressableSlots } from './Pressable.types'

const PressableRoot = styled('div', {
  name: 'Pressable',
  label: 'Pressable',
  shouldForwardProp: pressableShouldForwardProp,
  // Styled-system parsers run after theme styleOverrides/variants, so
  // per-instance props (m, p, width, ...) always beat the theme.
  systemProps: pressableSystemProps,
})(...pressableStyles)

/** Presses the element a key went to, as the browser does for a native button. */
const activate = (event: KeyboardEvent) => {
  event.preventDefault()
  // The listener is the root's, so the target it is on is the element.
  ;(event.currentTarget as HTMLElement).click()
}

/**
 * @description An unstyled clickable surface - button semantics (keyboard activation, focus ring,
 * disabled state) with none of a button's looks, so it can wrap arbitrary content without changing
 * its layout. It renders a `div` with a `role`, a tab stop and Enter/Space activation by default; `as`
 * gives another tag or component, and `href` an anchor.
 */
export const Pressable = defineComponent<
  PressableProps,
  PressableEmits,
  string,
  SlotsType<PressableSlots>
>(
  (props, { attrs, emit, slots }) => {
    const theme = useTheme()
    const defaults = useDefaultProps('Pressable')
    // The attributes of the element, read as values: the engine takes `style` as a sheet entry.
    const attributes: Readonly<Record<string, unknown>> = attrs

    const handleClick = (event: MouseEvent) => {
      // A native button ignores clicks while disabled; a shimmed element does not.
      if (props.disabled) {
        event.preventDefault()
        return
      }
      emit('click', event)
    }

    const handleKeydown = (event: KeyboardEvent) => {
      emit('keydown', event)
      if (props.disabled) {
        return
      }
      if (event.key === 'Enter') {
        activate(event)
      } else if (event.key === ' ') {
        // Space scrolls the page by default. Block that here and fire on keyup, which is when a
        // native button activates.
        event.preventDefault()
      }
    }

    const handleKeyup = (event: KeyboardEvent) => {
      emit('keyup', event)
      if (!props.disabled && event.key === ' ') {
        activate(event)
      }
    }

    return () => {
      const { as, feedback, color, activeOpacity, href, target, rel, type, style } = props
      const disabled = props.disabled ?? false
      // Resolution: explicit prop, then theme.components.Pressable.defaultProps, then
      // theme.defaults.*, then the literal fallback.
      const dp = defaults.value
      const element = as ?? (href == null ? 'div' : 'a')
      const isButton = element === 'button'
      // The browser activates buttons and anchors on its own; every other element needs the role,
      // the tab stop, and Enter/Space written out by hand.
      const shim =
        isButton || element === 'a'
          ? {
              onKeydown: (event: KeyboardEvent) => emit('keydown', event),
              onKeyup: (event: KeyboardEvent) => emit('keyup', event),
            }
          : {
              role: 'button',
              tabIndex: disabled ? -1 : 0,
              'aria-disabled': disabled || undefined,
              onKeydown: handleKeydown,
              onKeyup: handleKeyup,
            }

      return h(
        PressableRoot,
        {
          as: element,
          href,
          target,
          rel: getAnchorRel(target, rel),
          // Attributes only a native button understands - invalid anywhere else.
          type: isButton ? (type ?? 'button') : undefined,
          disabled: isButton ? disabled : undefined,
          feedback: feedback ?? dp.feedback ?? 'none',
          color: color ?? dp.color ?? themeDefault(theme.value, 'color', 'primary'),
          activeOpacity: activeOpacity ?? dp.activeOpacity ?? 0.7,
          isDisabled: disabled,
          onClick: handleClick,
          ...shim,
          ...attributes,
          ...mergeOverrides({ style, class: attributes.class }),
        },
        slots
      )
    }
  },
  {
    name: 'Pressable',
    inheritAttrs: false,
    props: {
      ...declare(
        'as',
        'feedback',
        'color',
        'activeOpacity',
        'href',
        'target',
        'rel',
        'type',
        'style'
      ),
      disabled: flag,
    },
    emits: {
      click: () => true,
      keydown: () => true,
      keyup: () => true,
    },
    slots: {},
  }
)
