'use client'

import { useContext, type ComponentType } from 'react'
import { navLinkShouldForwardProp } from '@gild-ui/shared/styles/NavLink'
import { BasePressable, BaseText } from '../base'
import { Icon } from '../Icon'
import { mergeOverrides } from '../style/overrides'
import { styled } from '../style/styled'
import { NavTreeContext } from './NavTreeContext'
import {
  navLinkLabelStyles,
  navLinkNoteStyles,
  navLinkStyles,
  type NavLinkStyleProps,
} from './NavTree.styles'
import type { NavLinkProps } from '../../../react/src/NavTree/NavLink/NavLink.types'

// An anchor on the web, the platform's pressable on a phone: the attributes of an anchor, which the
// pressable's own type (a button's) does not list, reach it as they are.
const NavLinkRoot = styled(BasePressable, {
  name: 'NavLink',
  label: 'NavLink',
  shouldForwardProp: navLinkShouldForwardProp,
})<NavLinkStyleProps>(...navLinkStyles) as unknown as ComponentType<
  NavLinkStyleProps & Record<string, unknown>
>

const NavLinkName = styled(BaseText, {
  name: 'NavLink',
  slot: 'label',
  label: 'NavLinkLabel',
  shouldForwardProp: navLinkShouldForwardProp,
})<Pick<NavLinkStyleProps, 'isCurrent'>>(navLinkLabelStyles)

const NavLinkNote = styled(BaseText, {
  name: 'NavLink',
  slot: 'note',
  label: 'NavLinkNote',
})(navLinkNoteStyles)

/**
 * A link to a page of the site, a row of a `NavTree`: its name, an optional note beside it, and a fill
 * when it is the current page (`aria-current="page"`). On the web a plain anchor, which a keyboard
 * follows as any link; on a phone a press calls `onClick`, then opens `href` unless `onClick` prevented
 * it (the app's own navigation). An external link opens in a tab of its own, `noopener noreferrer`, and
 * carries an arrow. Its props are `@gild-ui/react`'s.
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
      <NavLinkName isCurrent={isCurrent} {...mergeOverrides(slotProps?.label)}>
        {children}
      </NavLinkName>
      {note != null && <NavLinkNote {...mergeOverrides(slotProps?.note)}>{note}</NavLinkNote>}
      {isExternal && <Icon name="external_link" size="0.875rem" color="inherit" />}
    </NavLinkRoot>
  )
}
