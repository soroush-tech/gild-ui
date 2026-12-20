import { transition } from '@umber-style/motion'
import {
  defineComponent,
  h,
  onBeforeUnmount,
  ref,
  type ComponentPublicInstance,
  type SlotsType,
  type VNodeChild,
} from 'vue'
import { styled, type SlotProps } from '@gild-ui/vue'
import { Button } from '@gild-ui/vue/Button'
import { View, type ViewProps } from '@gild-ui/vue/View'
import { syntaxStyles } from '@gild-ui/shared/markdown/codeBlockSyntax'
import { declare, mergeOverrides } from '../props'
import { CheckIcon, CopyIcon } from '../icons'
import type { CodeBlockSlot } from '../themeTypes'
import '../themeTypes'

export * from '@gild-ui/shared/markdown/codeBlockData'
export type { CodeBlockSlot } from '../themeTypes'

/** The text without the newlines that end it (a scan from the end: no pattern to backtrack). */
function withoutTrailingNewlines(text: string) {
  let end = text.length
  while (end > 0 && text[end - 1] === '\n') end--
  return text.slice(0, end)
}

// The horizontally scrollable surface: terminal background + token theming.
const CodeSurface = styled(View, { name: 'CodeBlock', slot: 'surface', label: 'CodeSurface' })(
  syntaxStyles
)

// A single-column grid whose track is `minmax(0, 1fr)`: without the `0` minimum the track adopts the
// code's min-content width and the surface refuses to shrink inside a flex ancestor, overflowing the
// page. It also owns the reveal of the copy control (hidden until hover/focus).
const Wrapper = styled(View, { name: 'CodeBlock', label: 'CodeBlock' })({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  '& .code-copy': {
    opacity: 0,
    ...transition({ property: 'opacity', duration: 120, easing: 'ease' }),
  },
  '&:hover .code-copy, &:focus-within .code-copy': { opacity: 1 },
  '@media (hover: none)': { '& .code-copy': { opacity: 1 } },
})

/** How long the "copied" confirmation stays before reverting, in ms. */
const COPIED_RESET_MS = 2000

/** The props of `CodeBlock`: those of `View`, and the slots a theme can style. */
export type CodeBlockProps = Omit<ViewProps, 'slotProps'> & {
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<CodeBlockSlot>
}

/** The slots of the `CodeBlock` component: the code. */
export interface CodeBlockSlots {
  default?: () => VNodeChild
}

/**
 * Fenced-code block: a horizontally scrollable, syntax-highlighted surface with a copy-to-clipboard
 * button that sticks to the top-right while the block is in view.
 */
export const CodeBlock = defineComponent<
  CodeBlockProps,
  Record<never, never>,
  string,
  SlotsType<CodeBlockSlots>
>(
  (props, { attrs, slots }) => {
    const control = ref<ComponentPublicInstance>()
    const copied = ref(false)
    let timer: ReturnType<typeof setTimeout> | undefined
    onBeforeUnmount(() => clearTimeout(timer))

    const copy = () => {
      // The button lives outside the surface, which follows it, so the surface text is the code alone.
      // Drop the fence trailing newline(s) so the clipboard gets clean text.
      const content: string | null | undefined = control.value?.$el.nextElementSibling?.textContent
      const text = content && withoutTrailingNewlines(content)
      // The clipboard is unavailable in an insecure context, and a write can be refused: either way the
      // button stays as it was.
      if (!text || !navigator.clipboard?.writeText) return
      navigator.clipboard.writeText(text).then(
        () => {
          clearTimeout(timer)
          copied.value = true
          timer = setTimeout(() => (copied.value = false), COPIED_RESET_MS)
        },
        () => undefined
      )
    }

    return () => {
      const { slotProps, style } = props
      // `style` is a declared prop, so it is never among the attributes; the type of `attrs` has it as Vue's `StyleValue`.
      const { style: _style, ...otherAttributes } = attrs
      return h(
        Wrapper,
        {
          my: 2,
          position: 'relative',
          ...otherAttributes,
          ...mergeOverrides(slotProps?.root, { style, class: attrs.class }),
        },
        () => [
          h(
            View,
            {
              position: 'absolute',
              top: '8px',
              right: '8px',
              zIndex: 1,
              bg: 'paper',
              borderRadius: 'sm',
              class: 'code-copy',
              ref: control,
            },
            () =>
              h(
                Button,
                {
                  type: 'button',
                  variant: 'outlined',
                  color: 'default',
                  size: 'sm',
                  borderRadius: 'sm',
                  onClick: copy,
                  'aria-label': copied.value ? 'Copied' : 'Copy code',
                },
                () =>
                  copied.value
                    ? h(CheckIcon, { color: 'success', size: '1.1rem' })
                    : h(CopyIcon, { color: 'primary', size: '1.1rem' })
              )
          ),
          h(
            CodeSurface,
            {
              ...mergeOverrides(slotProps?.surface),
              as: 'pre',
              // Focusable so keyboard users can scroll overflowing lines with the arrow keys.
              tabIndex: 0,
              bg: 'terminal',
              p: 3,
              borderRadius: 'md',
              borderColor: 'light',
              borderWidth: 'thin',
              maxWidth: '100%',
              overflow: 'auto',
            },
            slots
          ),
        ]
      )
    }
  },
  {
    name: 'CodeBlock',
    inheritAttrs: false,
    props: declare('slotProps', 'style'),
    slots: {},
  }
)
