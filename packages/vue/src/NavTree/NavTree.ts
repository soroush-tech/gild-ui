import { computed, defineComponent, h, provide, type SlotsType } from 'vue'
import { navTreeStyles } from '@gild-ui/shared/styles/NavTree'
import { styled } from '../styled'
import { declare, rootProps } from '../props'
import { FlexRoot } from '../Flex/FlexRoot'
import { NavTreeContext } from './NavTreeContext'
import type { NavTreeProps, NavTreeSlots } from './NavTree.types'

const NavTreeRoot = styled(FlexRoot, { name: 'NavTree', label: 'NavTree' })(navTreeStyles)

/**
 * @description A tree of links to the pages of a site: its `NavGroup`s, each with its `NavLink`s,
 * and any link of its own. It is a column of plain markup - links and lists - so it is in the
 * server-rendered page and works with scripts off; a group that folds is a native `details`. Put it
 * in a landmark of your own - a `nav`, or the panel of a `Sidebar`. Any `Flex` prop applies.
 */
export const NavTree = defineComponent<
  NavTreeProps,
  Record<never, never>,
  string,
  SlotsType<NavTreeSlots>
>(
  (props, { attrs, slots }) => {
    provide(
      NavTreeContext,
      computed(() => ({ color: props.color ?? 'primary' }))
    )
    return () => {
      const { color: _color, ...rest } = props
      return h(NavTreeRoot, rootProps(rest, attrs), slots)
    }
  },
  {
    name: 'NavTree',
    inheritAttrs: false,
    props: declare('color', 'style'),
    slots: {},
  }
)
