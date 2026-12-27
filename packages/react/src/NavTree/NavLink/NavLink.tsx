'use client'

import { useContext } from 'react'
import { styled } from '@gild-ui/react-core/style/styled'
import { Icon } from '#src/Icon'
import { mergeOverrides } from '@gild-ui/react-core/style/overrides'
import {
  navLinkLabelStyles,
  navLinkNoteStyles,
  navLinkRootStyles,
  navLinkShouldForwardProp,
  type NavLinkRootStyleProps,
} from '@gild-ui/shared/styles/NavLink'
import type { NavLinkProps } from '@gild-ui/react-core/NavTree/NavLink/NavLink.types'
import { NavTreeContext } from '@gild-ui/react-core/NavTree/NavTreeContext'

export type { NavLinkProps } from '@gild-ui/react-core/NavTree/NavLink/NavLink.types'

// A rounded row, the current page filled with the color's tone; a hover is a wash of it.
const NavLinkRoot = styled('a', {
  name: 'NavLink',
  label: 'NavLink',
  shouldForwardProp: navLinkShouldForwardProp,
})<Omit<NavLinkRootStyleProps, 'theme'>>(navLinkRootStyles)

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
 * beside it, and a fill when it is the current page. It is a plain anchor - a keyboard follows it
 * as any link - with `aria-current="page"` for the current one. An external link opens in a tab
 * of its own, `noopener noreferrer`, and carries an arrow so it is not taken for a page here.
 */
export function NavLink({
  children,
  isCurrent = false,
  note,
  isExternal = false,
  color,
  style,
  className,
  slotProps,
  ...rest
}: Readonly<NavLinkProps>) {
  const tree = useContext(NavTreeContext)
  return (
    <NavLinkRoot
      isCurrent={isCurrent}
      accent={color ?? tree.color}
      aria-current={isCurrent ? 'page' : undefined}
      {...(isExternal && { target: '_blank', rel: 'noopener noreferrer' })}
      {...rest}
      {...mergeOverrides(slotProps?.root, { style, className })}
    >
      <NavLinkName {...slotProps?.label}>{children}</NavLinkName>
      {note != null && <NavLinkNote {...slotProps?.note}>{note}</NavLinkNote>}
      {isExternal && <Icon name="external_link" size="0.875rem" color="inherit" />}
    </NavLinkRoot>
  )
}
