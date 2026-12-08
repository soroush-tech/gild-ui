import { Comment, defineComponent, h, Text, type SlotsType, type VNode } from 'vue'
import { styled } from '../styled'
import { declare, rootProps } from '../props'
import { mergeOverrides } from '../overrides'
import {
  skeletonContentStyles,
  skeletonShouldForwardProp,
  skeletonStyles,
  skeletonSystemProps,
  skeletonWidth,
} from '@gild-ui/shared/styles/Skeleton'
import type { SkeletonProps, SkeletonSlots } from './Skeleton.types'

const SkeletonRoot = styled('span', {
  name: 'Skeleton',
  label: 'skeleton',
  shouldForwardProp: skeletonShouldForwardProp,
  systemProps: skeletonSystemProps,
})(...skeletonStyles)

// Sizes the skeleton to its children while keeping them invisible.
const HiddenContent = styled('span', {
  name: 'Skeleton',
  slot: 'content',
  label: 'SkeletonContent',
})(skeletonContentStyles)

/** Whether a node of the default slot shows something: a comment or an empty text does not. */
const isContent = (node: VNode) =>
  node.type !== Comment && !(node.type === Text && node.children === '')

export const Skeleton = defineComponent<
  SkeletonProps,
  Record<never, never>,
  string,
  SlotsType<SkeletonSlots>
>(
  (props, { attrs, slots }) =>
    () => {
      const { variant = 'text', animation = 'pulse', width, height, slotProps, style } = props
      // Vue hands a slot's content over as vnodes, a text as a text vnode.
      const content = slots.default?.() as VNode[] | undefined
      const hasChildren = content?.some(isContent) ?? false
      return h(
        SkeletonRoot,
        {
          variant,
          animation,
          width: skeletonWidth(width, hasChildren),
          height,
          ...rootProps({ slotProps, style }, attrs),
        },
        hasChildren
          ? () => h(HiddenContent, mergeOverrides(slotProps?.content), () => content)
          : undefined
      )
    },
  {
    name: 'Skeleton',
    inheritAttrs: false,
    props: declare('variant', 'animation', 'width', 'height', 'slotProps', 'style'),
    slots: {},
  }
)
