import { Comment, defineComponent, h, isVNode, type SlotsType, type VNodeChild } from 'vue'
import { styled } from '@gild-ui/vue'
import { useTheme } from '@gild-ui/vue/useTheme'
import { View } from '@gild-ui/vue/View'
import { themeDefault } from '@gild-ui/core/theme'
import { parseMarkdown } from '../../../react-markdown/src/tree/parseMarkdown'
import { declare, rootProps } from '../props'
import '../themeTypes'
import { renderNodes } from './render'
import type { PreviewProps, PreviewSlots } from './types'

export type {
  ImageProps,
  LinkProps,
  PreviewProps,
  PreviewSlotProps,
  PreviewSlots,
  TableCellProps,
} from './types'

// Keeps the content within its (flex-item) column on narrow viewports: shrink to fit, never exceed the
// container, and break long URLs/tokens instead of overflowing. Wide code blocks and tables keep their
// own horizontal scroll.
const PreviewRoot = styled(View, { name: 'MarkdownPreview', label: 'MarkdownPreview' })({
  minWidth: 0,
  maxWidth: '100%',
  overflowWrap: 'break-word',
})

/** The text of what a slot holds: the markdown source. */
function sourceOf(child: VNodeChild): string {
  if (Array.isArray(child)) return child.map(sourceOf).join('')
  if (typeof child === 'string') return child
  if (!isVNode(child) || child.type === Comment) return ''
  if (typeof child.children === 'string') return child.children
  return Array.isArray(child.children) ? sourceOf(child.children) : ''
}

/** Renders a markdown string - the default slot - with every element drawn by a primitive of the design system. */
export const Preview = defineComponent<
  PreviewProps,
  Record<never, never>,
  string,
  SlotsType<PreviewSlots>
>(
  (props, { attrs, slots }) => {
    const theme = useTheme()
    return () => {
      const tree = parseMarkdown(sourceOf(slots.default?.()))
      const context = {
        slotProps: props.slotProps ?? {},
        accent: themeDefault(theme.value, 'accentTextColor', 'primary'),
      }
      return h(PreviewRoot, rootProps(props, attrs), () => renderNodes(tree.children, context))
    }
  },
  {
    name: 'MarkdownPreview',
    inheritAttrs: false,
    props: declare('slotProps', 'style'),
    slots: {},
  }
)
