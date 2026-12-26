import { useContext } from 'react'
import { Linking } from 'react-native'
import { at, state } from '@umber-style/react-native'
import { mergeOverrides } from '../platform/overrides'
import { alpha, styled } from '@gild-ui/react-core/style/styled'
import { navLinkShouldForwardProp } from '@gild-ui/shared/styles/NavLink'
import type { NavTreeColor } from '@gild-ui/shared/props/NavTree'
import type { StyleTheme } from '@gild-ui/shared/theme/themes'
import type { NavLinkProps } from '@gild-ui/react-core/NavTree/NavLink/NavLink.types'
import { NavTreeContext } from '@gild-ui/react-core/NavTree/NavTreeContext'
import { Icon } from '../Icon'

// The phone's NavLink, over the same props as the web's: a pressable row - a link to the screen
// reader - with its name, its note and, for an external page, an arrow. A press opens its `href` in
// the system (`Linking.openURL`), as the phone's `Link` does; an app's own navigation takes the press
// in `onClick` and calls `event.preventDefault()`, and the address is then not opened. The current
// page is filled and selected in its `accessibilityState` (a phone has no `aria-current`); a hover has no phone form, so
// its wash is drawn while a finger holds the row. `target` and `rel` have no phone form either.

interface RootStyle {
  theme: StyleTheme
  isCurrent: boolean
  accent: NavTreeColor
}

// The current page is told to the screen reader in the platform's state of the element.
type RootProps = Omit<RootStyle, 'theme'> & { accessibilityState?: { selected: boolean } }

const NavLinkRoot = styled('button', {
  name: 'NavLink',
  label: 'NavLink',
  shouldForwardProp: navLinkShouldForwardProp,
})<RootProps>(({ theme, isCurrent, accent }: RootStyle) => {
  const { main } = theme.palette[accent]
  return {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space[1],
    paddingVertical: theme.space[1],
    paddingHorizontal: theme.space[2],
    borderRadius: 24,
    backgroundColor: isCurrent ? alpha(main, 0.28) : 'transparent',
    ...at(state('pressed'), { backgroundColor: alpha(main, isCurrent ? 0.28 : 0.1) }),
  }
})

const NavLinkName = styled('span', {
  name: 'NavLink',
  slot: 'label',
  label: 'NavLinkLabel',
  shouldForwardProp: (prop) => prop !== 'isCurrent',
})(({ isCurrent }: { isCurrent: boolean }) => ({
  flexGrow: 1,
  flexShrink: 1,
  minWidth: 0,
  fontWeight: isCurrent ? '600' : '400',
}))

const NavLinkNote = styled('span', {
  name: 'NavLink',
  slot: 'note',
  label: 'NavLinkNote',
})(({ theme }: { theme: StyleTheme }) => ({
  flexShrink: 0,
  fontSize: theme.fontSizes[0],
  color: theme.text.secondary,
}))

/**
 * A link to a screen of the app, a row of a `NavTree`: its name, an optional note beside it, and a
 * fill when it is the current one. A press opens `href`, unless `onClick` prevents it to navigate.
 */
export function NavLink({
  href,
  children,
  isCurrent = false,
  note,
  isExternal = false,
  color,
  onClick,
  // A link opens in the system, whatever its target and rel.
  target: _target,
  rel: _rel,
  style,
  className,
  slotProps,
  ...rest
}: Readonly<NavLinkProps>) {
  const tree = useContext(NavTreeContext)
  return (
    <NavLinkRoot
      role="link"
      isCurrent={isCurrent}
      accent={color ?? tree.color}
      accessibilityState={{ selected: isCurrent }}
      // The anchor's attributes, given to the row.
      {...(rest as Record<string, unknown>)}
      {...mergeOverrides(slotProps?.root, { style, className })}
      onClick={(event) => {
        // The press of the row, given as the web's click of the anchor.
        onClick?.(event as never)
        if (!event.isDefaultPrevented()) void Linking.openURL(href)
      }}
    >
      <NavLinkName isCurrent={isCurrent} {...mergeOverrides(slotProps?.label)}>
        {children}
      </NavLinkName>
      {note != null && <NavLinkNote {...mergeOverrides(slotProps?.note)}>{note}</NavLinkNote>}
      {isExternal && <Icon name="external_link" size={14} color="initial" />}
    </NavLinkRoot>
  )
}
