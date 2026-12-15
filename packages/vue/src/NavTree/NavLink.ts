import { computed, defineComponent, h, inject, type SlotsType } from 'vue'
import {
  navLinkLabelStyles,
  navLinkNoteStyles,
  navLinkRootStyles,
  navLinkShouldForwardProp,
} from '@gild-ui/shared/styles/NavLink'
import { styled } from '../styled'
import { declare, flag, rootProps } from '../props'
import { mergeOverrides } from '../overrides'
import { Icon } from '../Icon'
import { NavTreeContext } from './NavTreeContext'
import type { NavLinkProps, NavLinkSlots } from './NavLink.types'

// A rounded row, the current page filled with the color's tone; a hover is a wash of it.
const NavLinkRoot = styled('a', {
  name: 'NavLink',
  label: 'NavLink',
  shouldForwardProp: navLinkShouldForwardProp,
})(navLinkRootStyles)

const NavLinkName = styled('span', {
  name: 'NavLink',
  slot: 'label',
  label: 'NavLinkLabel',
})(navLinkLabelStyles)

const NavLinkNote = styled('span', {
  name: 'NavLink',
  slot: 'note',
  label: 'NavLinkNote',
})(navLinkNoteStyles)

/**
 * @description A link to a page of the site, a row of a `NavTree`: its name, an optional note
 * beside it, and a fill when it is the current page. It is an anchor - or a router's link through
 * `as` - with `aria-current="page"` for the current one. An external link opens in a tab of its own,
 * `noopener noreferrer`, and carries an arrow so it is not taken for a page here.
 */
export const NavLink = defineComponent<
  NavLinkProps,
  Record<never, never>,
  string,
  SlotsType<NavLinkSlots>
>(
  (props, { attrs, slots }) => {
    const tree = inject(
      NavTreeContext,
      computed(() => ({ color: 'primary' as const }))
    )
    return () => {
      const { href, isCurrent = false, isExternal = false, color, as, slotProps, style } = props
      return h(
        NavLinkRoot,
        {
          as: as ?? 'a',
          isCurrent,
          accent: color ?? tree.value.color,
          'aria-current': isCurrent ? 'page' : undefined,
          ...(isExternal && { target: '_blank', rel: 'noopener noreferrer' }),
          href,
          ...rootProps({ slotProps, style }, attrs),
        },
        // What is not drawn is left out, not rendered as an empty comment.
        () => [
          h(NavLinkName, mergeOverrides(slotProps?.label), () => slots.default?.()),
          ...(slots.note
            ? [h(NavLinkNote, mergeOverrides(slotProps?.note), () => slots.note?.())]
            : []),
          ...(isExternal
            ? [h(Icon, { name: 'external_link', size: '0.875rem', color: 'inherit' })]
            : []),
        ]
      )
    }
  },
  {
    name: 'NavLink',
    inheritAttrs: false,
    props: {
      href: null,
      ...declare('color', 'as', 'slotProps', 'style'),
      isCurrent: flag,
      isExternal: flag,
    },
    slots: {},
  }
)
