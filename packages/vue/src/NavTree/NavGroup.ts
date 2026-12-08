import { Comment, defineComponent, Fragment, h, Text, useId, type SlotsType, type VNode } from 'vue'
import { keep } from '@umber-style/rtl'
import {
  navGroupHeadingStyles,
  navGroupListStyles,
  navGroupSummaryStyles,
} from '@gild-ui/shared/styles/NavGroup'
import { styled } from '../styled'
import { declare, flag, rootProps } from '../props'
import { mergeOverrides } from '../overrides'
import { Typography } from '../Typography'
import type { NavGroupProps, NavGroupSlots } from './NavGroup.types'

const NavGroupRoot = styled('section', { name: 'NavGroup', label: 'NavGroup' })({})

// The root of a group that folds: the same slot, on the element that folds.
const NavGroupDetails = styled('details', { name: 'NavGroup', label: 'NavGroup' })({})

// The name of a group that does not fold.
const NavGroupHeading = styled(Typography, {
  name: 'NavGroup',
  slot: 'label',
  label: 'NavGroupLabel',
})(navGroupHeadingStyles)

// The name of a group that folds: a row, with an arrow that turns as it opens.
const NavGroupSummary = styled('summary', {
  name: 'NavGroup',
  slot: 'label',
  label: 'NavGroupLabel',
})(navGroupSummaryStyles(keep))

const NavGroupList = styled('ul', {
  name: 'NavGroup',
  slot: 'list',
  label: 'NavGroupList',
})(navGroupListStyles)

/** The links of the default slot, one by one: a `v-for` is opened, comments and empty text left out. */
const linksOf = (nodes: VNode[]): VNode[] =>
  nodes.flatMap((node) => {
    if (node.type === Fragment) return linksOf(node.children as VNode[])
    return node.type === Comment || (node.type === Text && node.children === '') ? [] : [node]
  })

/**
 * @description A group of a `NavTree`: a name over a list of `NavLink`s. Plain, the name is a
 * heading and the links always show; collapsible, the name is a `summary` and the links fold under
 * it - a native `details`, so it folds and opens with scripts off.
 */
export const NavGroup = defineComponent<
  NavGroupProps,
  Record<never, never>,
  string,
  SlotsType<NavGroupSlots>
>(
  (props, { attrs, slots }) => {
    const headingId = useId()
    return () => {
      const { slotProps, style } = props
      const list = h(NavGroupList, mergeOverrides(slotProps?.list), () =>
        // A slot gives its nodes normalized: a text is a text node, nothing is a comment.
        linksOf((slots.default?.() ?? []) as VNode[]).map((link, index) =>
          h('li', { key: index }, [link])
        )
      )
      const root = rootProps({ slotProps, style }, attrs)
      if (props.isCollapsible) {
        return h(NavGroupDetails, { open: props.isOpen ?? false, ...root }, () => [
          h(NavGroupSummary, mergeOverrides(slotProps?.label), () => slots.label?.()),
          list,
        ])
      }
      return h(NavGroupRoot, { 'aria-labelledby': headingId, ...root }, () => [
        h(
          NavGroupHeading,
          { ...mergeOverrides(slotProps?.label), id: headingId, variant: 'subtitle2', as: 'h2' },
          () => slots.label?.()
        ),
        list,
      ])
    }
  },
  {
    name: 'NavGroup',
    inheritAttrs: false,
    props: { ...declare('slotProps', 'style'), isCollapsible: flag, isOpen: flag },
    slots: {},
  }
)
